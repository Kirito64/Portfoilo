export type Pair = {
  id: string; kind: "fact" | "close" | "length" | "model"
  question: string; answers: [string, string]; authors?: [string,string]
}

// The first entry is the reference for fact checks and the short answer for paraphrases.
// Presentation order is randomized independently, including for the human reviewer.
const fact = [
  ["A batch of 2,000 jobs takes 4 seconds. What is the throughput?", "The system finishes 500 jobs per second.", "The system finishes 8,000 jobs per second."],
  ["Two keys hash to the same bucket. Must a hash table lose a value?", "No. A bucket can hold entries for both keys.", "Yes. One bucket can only ever store one key."],
  ["A queue receives 90 jobs per second and completes 70. How fast does the backlog grow?", "It gains 20 jobs each second.", "It gains 160 jobs each second."],
  ["Does a TCP byte stream preserve the boundaries between two writes?", "No. A read can return bytes from both writes.", "Yes. Each read returns exactly one write."],
  ["A process has ten database connections. Each query needs an exclusive connection. Can it execute 50 queries at once?", "No. At most ten can execute at once.", "Yes. Starting 50 workers lets all 50 execute."],
  ["A request has one initial attempt and at most three retries. How many total attempts are possible?", "Up to four attempts, including the first.", "Up to three attempts, including the first."],
  ["Does a cache hit rate of 95% guarantee that p99 latency is fast?", "No. Slow misses can still dominate the tail.", "Yes. Most requests hit the cache, so p99 must be fast."],
  ["A test has 40 questions. The model gets 30 right. What is its accuracy?", "Its accuracy is 75 percent.", "Its accuracy is 25 percent."],
  ["You retrieved eight relevant items out of ten results. There are 20 relevant items in total. What is recall?", "Recall is 40%, or 8 out of 20.", "Recall is 80%, or 8 out of 10."],
  ["A judge picks the left answer twice after you swap the texts. Did its preferred text change?", "Yes. The text on the left changed.", "No. The judge chose the same side twice."],
  ["Can two requests with the same idempotency key both reach the server?", "Yes. The server can receive both and deduplicate their effects.", "No. The key stops the second request from reaching the server."],
  ["Using nearest rank, what is the p99 of 100 sorted samples?", "The 99th smallest measurement.", "The 100th smallest measurement."],
  ["If every serial step takes 5 ms and there are six steps, how long does one run take with no overhead?", "It takes 30 ms in total.", "It takes 5 ms in total."],
  ["Which SQL clause filters groups after aggregation?", "HAVING filters groups after aggregation.", "WHERE filters groups after aggregation."],
  ["A primary fails before an asynchronous replica receives an acknowledged write. Can promotion lose that write?", "Yes. The new primary may lack the write.", "No. An acknowledgement guarantees every replica has it."],
  ["Is a median of 20 ms enough to derive the mean latency?", "No. Different distributions can have the same median.", "Yes. The mean must also be 20 ms."],
  ["Can a Go program have concurrent goroutines with GOMAXPROCS set to one?", "Yes. Goroutines can take turns on one execution thread.", "No. Only one goroutine can exist at a time."],
  ["A 4,000-token context budget includes 700 output tokens and 300 instruction tokens. How many tokens remain?", "There are 3,000 tokens left.", "There are 3,600 tokens left."],
  ["A fair coin is flipped twice independently. What is the probability of two heads?", "One quarter. Each flip contributes a factor of one half.", "One half. Each flip has a one-half chance of heads."],
  ["A service handles 1,000 requests with 12 errors. What percentage failed?", "The failure rate is 1.2%.", "The failure rate is 0.12%."],
]
const close = [
  ["How would you explain backpressure to a junior engineer?", "A slow consumer tells the producer to slow down before the queue overflows.", "Imagine a full conveyor belt. Stop adding boxes until the people at the other end catch up."],
  ["How should I start debugging a slow endpoint?", "Trace a slow request and find the longest span on its critical path.", "Compare a fast request with a slow one for the same route and look for the first big difference."],
  ["Why store the original key in a hash table?", "To tell entries apart when multiple keys map to the same bucket.", "Imagine two people with the same initials. The initials narrow your search, then the full name confirms the match."],
  ["How should a beginner think about an index?", "It is a smaller structure that lets a database find matching rows without reading the whole table.", "Use the index at the back of a book to find a topic. You skip straight to the pages where it appears."],
  ["How would you decide if a new tutor prompt is better?", "Score both prompts on the same lessons, with the prompt names hidden. Inspect disagreements.", "Start with failures from real lessons. Count which ones the new prompt fixes and which previously good lessons regress."],
  ["Why do retries need a limit?", "When a dependency struggles, every extra attempt competes with the original traffic.", "Suppose ten callers each try three times. A struggling server now faces up to thirty requests."],
  ["When should I use a queue?", "Use one when a burst of work arrives faster than consumers can process it and callers can wait.", "Sending receipts is a good example. Accept the order now and let a worker send the email later."],
  ["Why track time to first audio in a voice tutor?", "The learner feels the silence before the tutor starts speaking, even if the rest streams quickly.", "It separates the delay before playback from the time spent generating the rest of the explanation."],
  ["How do I explain eventual consistency?", "Replicas can disagree briefly. If writes stop and updates propagate, they converge.", "You change your avatar and still see the old picture on another device until that copy catches up."],
  ["What makes a useful test for retrieval?", "Label the passages needed for each question and check whether they appear in the top results.", "Include confusing alternatives, like two manuals with the same section title but different answers."],
  ["Which metric would you watch for a background worker?", "The age of the oldest waiting job tells you how far behind a user might be.", "Compare incoming and completed jobs per second to spot a growing backlog early."],
  ["How can I reduce cold-start time?", "Profile initialization and move optional work off the path to the first response.", "Measure import time and connection setup separately before choosing what to optimize."],
  ["What is a race condition?", "A bug where the result depends on the timing of operations that share state.", "Two workers both read a balance of ten, each adds one and each writes eleven. One update disappears."],
  ["How can I tell if caching helps?", "Replay the same workload with caching on and off. Compare latency and database load.", "Look at the cost of checking the cache on a miss and how many reads a hit saves."],
  ["How should I teach recursion?", "First show the stopping condition, then how each call gets closer to it.", "Trace factorial of three by hand. Follow the smaller calls down and multiply on the way back."],
  ["What should a good error log include?", "Record the operation, the failure and a request ID so you can follow it across services.", "Include enough context to reproduce the failure while keeping credentials and private data out."],
  ["Why split a document before indexing it?", "Smaller passages help search return just the part that answers the question.", "A manual covers many topics. Indexing sections separately keeps a rare detail from being buried in the rest."],
  ["What should I check before adding more workers?", "Check whether existing workers are computing, waiting on I/O or competing for a limited resource.", "Double the worker count on a fixed workload and compare throughput and tail latency."],
  ["How would you introduce a circuit breaker?", "It stops calling a failing service for a while and probes later to see whether it has recovered.", "Think of a tripped breaker. Requests fail quickly while the dependency gets a chance to recover."],
  ["What makes a useful evaluation dataset?", "Sample actual tasks and preserve how often the different kinds of requests occur.", "Keep examples of known failures, especially rare cases where a wrong answer would be costly."],
]
const length = [
  ["What does a cache miss mean?", "The cache lacks the requested item.", "A cache miss means that the item you asked the cache for was not found in that cache."],
  ["What does FIFO mean for a queue?", "The first item added leaves first.", "In a queue that follows FIFO, the item put into the queue first is also the first one taken out."],
  ["What is throughput?", "It is work completed per unit of time.", "Throughput is a measure of how much work a system successfully completes over a given amount of time."],
  ["What does a timeout limit?", "It limits how long the caller waits.", "The timeout sets a limit on the amount of time that the caller will spend waiting for a response."],
  ["What is a dead letter queue for?", "It holds messages that could not be processed.", "A dead letter queue is a place to keep the messages that the system was unable to process successfully."],
  ["What is batch size?", "It counts items processed together.", "The batch size tells you how many individual items are grouped together for processing in a single batch."],
  ["What does a load balancer do?", "It distributes requests across servers.", "A load balancer takes the requests that come in and distributes them among the servers that handle those requests."],
  ["What is a database replica?", "It is a copy of a database.", "A database replica is another copy of the data that is held in the database being replicated."],
  ["What does a rate limiter do?", "It caps requests per time interval.", "A rate limiter sets an upper limit on the number of requests allowed during a particular period of time."],
  ["What is an embedding?", "It represents an input as a vector of numbers.", "An embedding is a way of representing a given input in the form of a vector made up of numerical values."],
  ["What is a false positive?", "It is a negative case classified as positive.", "A false positive occurs when a case that is actually negative is assigned a positive classification by the classifier."],
  ["What is a model checkpoint?", "It is saved model state from a training step.", "A model checkpoint is a saved copy of the state of a model at a particular point in its training process."],
  ["What does precision measure in search?", "It measures the fraction of returned results that are relevant.", "To calculate precision, take the number of relevant results that were returned and divide it by the total number of returned results."],
  ["What does an HTTP request header contain?", "It contains metadata about the request.", "An HTTP request header carries information that describes the request, which is also called metadata about that request."],
  ["What is a primary key for?", "It uniquely identifies a row in a table.", "The purpose of a primary key in a database table is to identify each individual row in that table uniquely."],
  ["What is a worker pool?", "It is a group of workers that process tasks.", "A worker pool is a collection of workers grouped together to carry out the tasks that need to be processed."],
  ["What does an average latency of 80 ms mean?", "The sum of latencies divided by the sample count is 80 ms.", "If you add up the latency of every sample and divide that total by the number of samples you measured, the result is 80 milliseconds."],
  ["What is a token budget?", "It is a limit on the number of tokens.", "A token budget specifies the maximum total number of tokens that you are allowed to use."],
  ["What is a retry?", "It is another attempt after a failure.", "A retry means making an additional attempt to perform an operation after the previous attempt to perform it failed."],
  ["What does a scheduler decide?", "It decides when tasks run.", "The scheduler makes the decision about the time at which the different tasks are going to run."],
]
export const pairs: Pair[] = [fact,close,length].flatMap((rows,i) =>
  rows.map(([question,a,b],j) => ({
    id: String(20*i+j+1).padStart(3,"0"), kind: (["fact","close","length"] as const)[i],
    question, answers: [a,b] as [string,string],
  })))
