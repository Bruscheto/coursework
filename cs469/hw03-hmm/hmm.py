import math
import sys
from collections import Counter, defaultdict


def load_pos(fp):
    all_sents = []
    sent = []
    with open(fp, "r", encoding="utf-8") as f:
        for raw in f:
            line = raw.rstrip("\n")
            if line == "":
                if sent:
                    all_sents.append(sent)
                    sent = []
                continue
            row = line.split("\t")
            if len(row) != 2:
                raise ValueError(f"wrong format")
            sent.append((row[0], row[1]))
    if sent:
        all_sents.append(sent)
    return all_sents


def load_words(fp):
    all_sents = []
    sent = []
    with open(fp, "r", encoding="utf-8") as f:
        for raw in f:
            tok = raw.rstrip("\n")
            if tok == "":
                if sent:
                    all_sents.append(sent)
                    sent = []
                continue
            sent.append(tok)
    if sent:
        all_sents.append(sent)
    return all_sents


def oov_guess(w, common_tag):
    if w.isdigit():
        return "CD"
    if all(not c.isalnum() for c in w):
        return "."
    if w[:1].isupper():
        return "NNP"
    lw = w.lower()
    if lw.endswith("ing"):
        return "VBG"
    if lw.endswith("ed"):
        return "VBD"
    if lw.endswith("ly"):
        return "RB"
    if lw.endswith("s"):
        return "NNS"
    return common_tag


def train_hmm(train_sents):
    start = "<s>"
    tags = set()
    tag_ct = Counter()
    trans_ct = defaultdict(Counter)
    emit_ct = defaultdict(Counter)
    word_tag_ct = defaultdict(Counter)
    word_ct = Counter()

    for sent in train_sents:
        prev = start
        for w, t in sent:
            tags.add(t)
            trans_ct[prev][t] += 1
            emit_ct[t][w] += 1
            word_tag_ct[w][t] += 1
            word_ct[w] += 1
            tag_ct[t] += 1
            prev = t

    tags = sorted(tags)
    vocab = set(word_tag_ct.keys())

    trans_alpha = 0.001
    emit_alpha = 0.001
    num_tags = len(tags)
    vocab_size = len(vocab)

    log_trans = defaultdict(dict)
    for prev in [start] + tags:
        denom = sum(trans_ct[prev].values()) + trans_alpha * num_tags
        for curr in tags:
            prob = (trans_ct[prev][curr] + trans_alpha) / denom
            log_trans[prev][curr] = math.log(prob)

    log_emit_known = defaultdict(dict)
    log_emit_unk = {}
    for t in tags:
        denom = tag_ct[t] + emit_alpha * (vocab_size + 1)
        for w, c in emit_ct[t].items():
            log_emit_known[t][w] = math.log((c + emit_alpha) / denom)
        log_emit_unk[t] = math.log(emit_alpha / denom)

    hapax_tag = Counter()
    for w, c in word_ct.items():
        if c == 1:
            t = next(iter(word_tag_ct[w]))
            hapax_tag[t] += 1
    hapax_total = sum(hapax_tag.values())

    common_tag = tag_ct.most_common(1)[0][0]
    return {
        "tags": tags,
        "log_trans": log_trans,
        "log_emit_known": log_emit_known,
        "log_emit_unk": log_emit_unk,
        "common_tag": common_tag,
        "word_tag_opts": {w: set(ts.keys()) for w, ts in word_tag_ct.items()},
        "hapax_tag": hapax_tag,
        "hapax_total": hapax_total,
    }


def emit_log(w, t, m):
    if w in m["log_emit_known"][t]:
        return m["log_emit_known"][t][w]

    s = m["log_emit_unk"][t]
    s += math.log((m["hapax_tag"][t] + 1) / (m["hapax_total"] + len(m["tags"])))
    g = oov_guess(w, m["common_tag"])
    if t == g:
        s += math.log(3.0)
    return s


def run_viterbi(words, model):
    if not words:
        return []

    tags = model["tags"]
    log_trans = model["log_trans"]

    dp = []
    back = []

    first_scores = {}
    first_back = {}
    w0 = words[0]
    first_cands = model["word_tag_opts"].get(w0, tags)
    for t in first_cands:
        first_scores[t] = log_trans["<s>"][t] + emit_log(w0, t, model)
        first_back[t] = None
    dp.append(first_scores)
    back.append(first_back)

    for i in range(1, len(words)):
        w = words[i]
        curr_scores = {}
        curr_back = {}
        cands = model["word_tag_opts"].get(w, tags)
        for cur_t in cands:
            emit = emit_log(w, cur_t, model)
            best_prev = None
            best_score = -1e100
            for prev_t, prev_score in dp[i - 1].items():
                s = prev_score + log_trans[prev_t][cur_t] + emit
                if s > best_score:
                    best_score = s
                    best_prev = prev_t
            curr_scores[cur_t] = best_score
            curr_back[cur_t] = best_prev
        dp.append(curr_scores)
        back.append(curr_back)

    last_tag = max(dp[-1], key=dp[-1].get)
    out_tags = [last_tag]
    for i in range(len(words) - 1, 0, -1):
        out_tags.append(back[i][out_tags[-1]])
    out_tags.reverse()
    return out_tags


def tag_sents(word_sents, model):
    out = []
    for sent in word_sents:
        ts = run_viterbi(sent, model)
        out.append(list(zip(sent, ts)))
    return out


def write_pos(fp, tagged_sents):
    with open(fp, "w", encoding="utf-8") as f:
        for sent in tagged_sents:
            for w, t in sent:
                f.write(f"{w}\t{t}\n")
            f.write("\n")


def main(args):
    if len(args) != 4:
        return 1

    train_fp = args[1]
    in_fp = args[2]
    out_fp = args[3]

    train_sents = load_pos(train_fp)
    input_sents = load_words(in_fp)

    model = train_hmm(train_sents)
    tagged = tag_sents(input_sents, model)
    write_pos(out_fp, tagged)

    print("done.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
