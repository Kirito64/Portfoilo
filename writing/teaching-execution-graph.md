# How we built a graph execution engine for an AI teacher

*Jatin Chhangani · Engineering at Curo*

There are seven empty buckets on the whiteboard. Our tutor points at bucket 3 and starts to explain why the word `CAT` belongs there.

> **Tutor** — Twenty-four divided by seven leaves a remainder of…
>
> **Learner** — Wait. Where did twenty-four come from?

If you were teaching this at a desk, you’d probably leave your drawing alone, write a few numbers next to the letters, and go back to the division. You might also change what you were planning to say next. If the learner missed how you turned a word into a number, you’ll want to show that calculation again for the next word.

There are three different decisions in that little exchange. **Keep the drawing. Repeat the sentence. Reconsider the next explanation.**

At Curo, we build a voice tutor that teaches on a shared whiteboard. The interesting question for us was how to give the tutor that kind of freedom while keeping track of the lesson it had agreed to teach.

We use a **Teaching Execution Graph**, or TEG. A TypeScript service builds a lesson, and a Python agent executes it in a live session. The two services can even be working on different parts of the same lesson at the same time.

I’ll follow a hash-table lesson across that boundary, from the first planning decision to the moment the learner comes back after closing the app.

*The lesson and dialogue are illustrative. The interruption trace later in the article comes from running our Python delivery code with those example sentences and simulated speech and whiteboard tools. I’ll call out where the system has more than one execution mode.*

## A lesson you can check by hand

Suppose someone asks, “How does a hash table find a value, and what happens if two keys go to the same place?”

We’ll build a tiny dictionary. Our keys are uppercase words, and our values are definitions. We have seven buckets, numbered 0 through 6. For this lesson, we give each letter its position in the alphabet, add the positions together, and take the remainder after dividing by seven.

| Key | Letter values | Sum | Bucket |
| --- | --- | --- | --- |
| CAT | 3 + 1 + 20 | 24 | 3 |
| ACT | 1 + 3 + 20 | 24 | 3 |
| DOG | 4 + 15 + 7 | 26 | 5 |

This is a deliberately poor hash function. It throws away letter order, which makes it wonderfully easy to produce a collision. Ask a learner to rearrange the letters in CAT and they can find one themselves.

We’ll store both entries in bucket 3 using a technique called *separate chaining*. Looking up ACT means going to bucket 3, then comparing the keys there until we find ACT. If we stop at the bucket number, we might give someone the definition of a cat when they wanted a verb.

That last mistake gives us a useful way to specify the lesson. By the end, a learner should be able to explain **why we still store the original key after computing its bucket**.

## What the planner has to produce

Our TypeScript service, AIService, can reuse a completed lesson or build one from the material associated with a learning request. Let’s take the fresh build.

The builder prepares the source material, the learner’s level, any concepts already specified by the section and the things the lesson has been asked to cover. If the section already names its concepts, those help determine how much room the lesson gets. Otherwise, the curriculum stage can choose them.

The curriculum describes the objective, what we can assume, the scope, examples and likely misconceptions. One detail I like is that the planner has to account for explicit requests. In our example, the learner asked about collisions. A perfectly clear explanation of hashing that ends after inserting CAT would still leave half the question unanswered.

The lesson planner breaks this material into **beats**. A beat is a unit of teaching with a purpose. It can take several sentences, use a drawing and survive an interruption. Here’s one possible plan.

| Beat | What happens | What the learner should be able to do |
| --- | --- | --- |
| b01 | Show the dictionary and seven buckets | Explain what we’re trying to find |
| b02 | Insert CAT | Compute a bucket from a key |
| b03 | Try ACT | Predict and recognise a collision |
| b04 | Keep both entries in bucket 3 | Explain why neither entry is overwritten |
| b05 | Look up ACT, then try DOG | Distinguish locating a bucket from finding a key |

The plan carries relationships that are easy to lose in prose. A beat can introduce a question that another beat resolves. It can identify the step of a worked example it owns and which requests it addresses. If the proposed plan can’t teach something the curriculum promised, it can hand that demand back with a reason.

For instance, b03 can end with two words competing for one bucket. The fact that the question is still open is intentional. By the end of b04 we need an answer.

This is also why the builder derives the overall teaching sequence from the planned beats. Asking a model to separately describe the sequence would give us two descriptions of the same thing to keep consistent.

## Giving the whiteboard a plan of its own

Consider what we’d like the learner to see when ACT arrives. The array should still be there. CAT should still be in bucket 3. We want the learner to notice that the second arrow lands at exactly the same place.

If each beat independently asked for “a picture of a hash table”, we’d have no reason to expect the pictures to line up.

So the lesson has a board plan. It describes pages, visual objects and which beats show them. A single page can serve several beats. A later explanation can refer to a visual introduced earlier.

Here’s a simplified view of the information that comes together for b02. I’ve shortened the fields and combined the teaching and board views so they fit together on the page.

```json
{
  "id": "b02",
  "purpose": "Compute the bucket for CAT",
  "outline": [
    "Number the buckets from 0 to 6.",
    "Use A = 1 through Z = 26. CAT gives 3 + 1 + 20 = 24.",
    "Divide 24 by 7. The remainder is 3."
  ],
  "recovery": [
    "Lay out three groups of seven and count what is left."
  ],
  "visuals": ["buckets", "cat-calculation"],
  "opensNext": "Can a different word land in bucket 3?"
}
```

The distinction between the outline and the picture matters. A writer can explain the remainder in several ways. A cue that refers to a particular picture has to refer to something the board can actually show at that point.

In the builder, the work is split across planning, visual direction and beat authoring. Depending on the build path, some decisions share a model call, and some work can overlap. A beat that needs a particular scene has a dependency that a plain spoken beat doesn’t. We can write the plain beat while that scene is being planned.

The beat author supplies the outline, ways to explain the idea again and optional material for going deeper. Code assembles the outputs into a versioned lesson shared by both services. The builder checks the structure and runs rendering checks against the assembled lesson. When a check identifies a repairable issue, the build loop can send it back to the stage responsible, within a retry budget.

A plausible sentence and a drawable instruction have different acceptance criteria. “Follow the second arrow” is a perfectly good sentence. It’s a poor instruction if only the first arrow exists.

## What makes this a graph?

At the boundary between services there are two representations of the lesson. AIService produces a lesson contract. TeachingAgentService adapts that contract into the graph its runtime already knows how to execute.

The adapter sorts the beats by teaching order, turns each into a node, sets the first node as the entry point and connects consecutive nodes. The essential operation looks like this, with types and metadata removed.

```python
beats = sorted(lesson.beats, key=lambda beat: beat.order)
nodes = [make_teaching_node(beat) for beat in beats]
edges = [(a.id, b.id) for a, b in zip(nodes, nodes[1:])]
```

For the v2 lecture path, **the graph is a chain**. In fact, the runtime’s normal advance function indexes nodes by teaching order and looks up the next one directly. It doesn’t ask a model to choose an outgoing edge on every turn.

So what do we gain over a list of paragraphs?

A stable address for each piece of work. The board compiler can attach instructions to b02. The delivery system can prepare b03 while b02 is being spoken. A checkpoint can record where the learner was. All three can agree on what b02 means even when the actual words spoken change.

The adapter also gives the outline two jobs. It supplies content for the tutor and identifies what the tutor should cover. Recovery explanations, the running example and transitions remain available to the runtime. The original lesson travels with the graph because the board compiler needs its page and visual relationships.

There’s a useful limit to what we represent with edges. When someone asks where 24 came from, we don’t need to generate a new lesson graph. We’re still teaching b02.

## Starting before the whole graph exists

There’s a catch with planning a whole lesson in advance. The learner is sitting in a live room while we’re making decisions about a diagram they might see ten minutes from now.

We support several ways to start a session. A completed lesson can be loaded immediately. On a fresh build, the streaming path can start with a small opening while the full lesson is built in the background. With incremental delivery enabled, the agent can also receive intermediate versions.

The hard constraint comes from the board. The agent compiles a beat’s board instructions once. If an early version puts the buckets across the top of the page and a later version moves them to the bottom, an instruction compiled against the first version could point into empty space.

That gives us two ways to overlap generation with teaching.

### Finish the board, then fill in the words

Once the board is fixed, an unfinished beat can occupy its eventual position on the right page with short placeholder content. As authors finish their work, the agent receives updated content for those positions.

One subtlety is that even a placeholder has to make structural sense. A scene might reveal three frames at three different points in an explanation. The placeholder needs enough points for those references to be valid, while still looking unfinished to the delivery code.

### Build the opening and first concept independently

In our head-first path, the builder gives the opening and first concept their own planning and validation pass. With our example, that gets us through CAT. The rest of the build inherits what the learner has already seen.

Some checks make sense immediately. We can check whether the opening board is drawable. Others have to wait. We can’t require b02 to have resolved the collision question if b03 hasn’t even introduced ACT.

After the remaining pages are appended, the builder checks the combined board. It also verifies that the original pages and visual objects still appear unchanged at the beginning. That second check matters because fitting and validating a whole board can itself change the layout.

The code has a particularly useful rule here. **A repair to the remaining lesson can’t reach back and rearrange a page the learner has already seen.**

In one set of local builds, the opening and first concept went out in 26–34 seconds in seven of eight runs. With the switch off, the comparison runs took 107–114 seconds. Those timings measure when the builder sent the material. The tutor might still be speaking the introduction. To measure the learner’s wait, we also need to know when the first explanation reaches their ears.

## How a running tutor receives new work

When AIService has a partial lesson ready, it saves that version to the session record with a flag indicating that more is coming. Then it sends a notification over Redis Pub/Sub.

A useful way to read the protocol is that the notification means *go and look again*. The lesson itself lives in the saved version.

The order matters. If we announced b03 before saving it, a fast subscriber could wake up, fetch the old lesson and go back to sleep. Saving first means the update is already available when the notification arrives.

The Python worker also polls for updates on a five-second interval while the reload loop is active. A missed notification can delay the update, but the worker has another way to find it. If several updates land close together, the worker can pick up the newer snapshot without replaying every notification.

The completed build is saved with the completion flag set. Whether a delivery is complete lives alongside the lesson. The same content can be the entire lesson in one session or the beginning of a longer lesson in another.

## Executing b02

By now the worker has a node, a board plan and a live voice session. How does it get from those ingredients to a tutor pointing at bucket 3?

The board compiler assigns a visual to the first beat that shows it. That beat gets a panel with drawing moves. If a later beat needs the visual again, it can refer back to the earlier work. The first beat on a page starts a new board. Other beats on that page can continue it.

For our example, b02 can use the array introduced in b01, add the arithmetic and point at the result. b03 can bring ACT into the same example without independently drawing another seven buckets.

The live components share a session-specific **Lesson Room**. Redis holds the latest plan, board state, current context and learner history. Live events such as speech activity travel over Pub/Sub. If a component needs to find out which page is active, it can read the current state without reconstructing it from everything everyone has said.

One delivery mode, which we call composed delivery, prepares an idea as a set of sentences with board cues. A cue fires as its sentence starts. Here’s the input I used to exercise the delivery code, simplified to the relevant fields.

```python
Sentence("Here are seven buckets.", [Cue("show", "buckets")])
Sentence(
    "Twenty-four divided by seven leaves a remainder of three.",
    [Cue("point", "Bucket 3")],
)
Sentence("So we store CAT in bucket three.", [])
```

This is a small slice of b02. Assume the letter values have already been introduced. The sentence boundary gives the execution engine a place to coordinate speech and drawing, and a place to resume if the learner speaks.

The composed path is optional. If an idea isn’t available before the first sentence, delivery can fall back to the ordinary voice turn. That distinction matters when describing what the system guarantees.

## The interruption, one event at a time

I ran the three sentences above through our Python delivery class using the session and cache doubles from its test suite. I configured the speech hook to report an interruption on the division sentence. The hooks recorded calls instead of playing audio or rendering pixels.

Here’s the resulting trace, with the internal voice instruction abbreviated.

| Step | Tool call or event | What the learner would experience |
| --- | --- | --- |
| 1 | Show buckets | The array appears |
| 2 | Say the first sentence | “Here are seven buckets.” |
| 3 | Point to bucket 3 | Attention moves to the destination |
| 4 | Attempt the division sentence | The learner interrupts |
| 5 | Send the voice agent an answer-only instruction | The learner gets room to ask a question |
| 6 | Retry the division sentence | The explanation resumes |
| 7 | Say the final sentence | “So we store CAT in bucket three.” |
| 8 | Hand off the beat | The runtime considers moving on |

The test simulated the interruption. It didn’t generate the learner’s question or an answer. In our example, that exchange might sound like this.

> **Learner** — Where did twenty-four come from?
>
> **Tutor** — We gave each letter its position in the alphabet. C is three, A is one and T is twenty. Add them up and you get twenty-four.

Look at steps 3 and 6. There were **two attempts to say the division sentence and one call to point at bucket 3**.

Here is the control flow in simplified form.

```python
for attempt in range(max_attempts):
    if not await still_teaching_this_beat():
        return

    if attempt == 0:
        await fire_board_cues(sentence)

    if await say(sentence.text):
        break

    await ask_voice_to_answer_only()
    await wait_for_exchange()
```

The retry belongs to the speech operation. The board cue is attached to the first attempt. This is a local rule within a delivery loop. It doesn’t promise exactly-once execution across process crashes or network failures.

There’s one more effect you can’t see on the board. While the tutor speaks b02, the composer can prepare b03 in the background. That saves time, but the prepared explanation was written before the learner asked about the arithmetic.

The test cache recorded that **b03 was discarded and started again**. The next explanation now has a chance to incorporate the exchange. Instead of jumping straight to the collision, the tutor could walk through A = 1, C = 3 and T = 20 before asking where ACT lands.

This is my favourite detail in the execution model. The drawing is still valid. The sentence is still useful. The next explanation is the part that has gone stale.

## Who decides when to move on?

Finishing the audio and advancing the lesson are separate operations. At the end of an idea, composed delivery uses the same handoff path as the voice agent.

The handoff can take account of what has been covered, outstanding visual work and whether the learner is still asking something. The v2 lecture representation doesn’t put a graded question on every beat. We can move on from b02 without manufacturing a quiz just to unlock b03.

There’s also a race between the two services. What if the learner is ready for ACT and the writer hasn’t finished b03?

When the readiness check can see that the next beat is unfinished, a normal handoff can ask the tutor to stay with the current idea and trigger a reload. One useful thing to do here would be to ask the learner to calculate the bucket for DOG. The hold has a limit, and an explicit request from the learner to move on bypasses this particular wait.

Once the handoff succeeds, the ordinary successor function takes us to b03. ACT lands in bucket 3. In b04 we keep both key–value pairs there. In b05 the tutor can finally ask the question the whole example was built around.

> If I already know the bucket, why do I need to keep the key?

The learner can answer by pointing at the two entries in front of them.

## Closing the app is a different kind of interruption

Suppose the learner leaves just after both entries have been stored. When they return, the most useful place to start is the bucket containing both entries.

A transcript might tell us that the tutor said “look at these two words”. It can’t tell us whether the drawing completed, which page was open or which visual objects the agent can refer to again.

The teaching service checkpoints its progress through BoardService, which persists it in Postgres. That snapshot includes the active node, teaching history, board layout, page metadata and which planned visuals have been drawn. The client separately restores the drawing history that puts the marks back on screen.

On rejoin, the worker checks whether it can use the saved state with the lesson it has loaded. If the saved node still exists and the snapshot is usable, it can restore there. Otherwise it can start fresh. A checkpoint gives us a place to resume the lesson, with no promise of returning to the exact audio sample where someone closed the app.

That’s a different recovery problem from retrying a sentence. The live interruption needed a short-lived cursor. Rejoining needs a durable agreement between what the tutor remembers and what the learner can see.

## What the graph buys us

If you draw the five nodes of our hash-table lesson on a piece of paper, the result looks almost disappointingly simple. Five boxes and four arrows.

The interesting part is what can happen while the cursor sits on the second box. The planner can be working on the rest of the lesson. The voice can be halfway through a sentence. The board can already show the answer. The next explanation can be sitting in a cache, ready to go.

Then the learner asks a question.

“Where did twenty-four come from?”

We keep the page, answer the question, repeat the sentence and prepare the next explanation again. The graph gives every part of the system a way to agree on which work still counts.
