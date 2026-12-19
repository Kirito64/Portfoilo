"""Offline, one request at a time. Stdout is reserved for the JSON protocol."""
import json, sys, time
import torch, transformers
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

name = "google/flan-t5-small"
torch.set_num_threads(4)
tokenizer = AutoTokenizer.from_pretrained(name, local_files_only=True)
model = AutoModelForSeq2SeqLM.from_pretrained(name, local_files_only=True).eval()
labels = ["A", "B", "C"]
ids = tokenizer(labels, add_special_tokens=False).input_ids
assert all(len(i) == 1 for i in ids)
start = torch.tensor([[model.config.decoder_start_token_id]])
idx = [i[0] for i in ids]

def infer(prompt):
    x = tokenizer(prompt, return_tensors="pt", verbose=False)
    if x.input_ids.shape[1] > 512:
        raise ValueError("Prompt exceeds the pilot limit")
    logits = model(**x, decoder_input_ids=start, use_cache=False).logits[0, 0, idx]
    return logits.tolist(), x.input_ids.shape[1]

data = json.load(sys.stdin)
rows = []
with torch.inference_mode():
    infer("Warm up")
    for prompt in data:
        t = time.perf_counter()
        scores, size = infer(prompt)
        label = labels[scores.index(max(scores))]
        rows.append(dict(label=label, ms=round((time.perf_counter()-t)*1000, 4),
                         input=size, output=1, scores=scores))
print(json.dumps(dict(model=name, version=f"{model.config._commit_hash} · torch {torch.__version__} · transformers {transformers.__version__}",
                      method="CPU · restricted first token", rates=[0,0], rows=rows), allow_nan=False))
