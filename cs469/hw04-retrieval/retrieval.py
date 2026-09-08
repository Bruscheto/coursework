#!/usr/bin/env python3

import math
import re
import importlib.util
from collections import Counter


DATA_DIR = "./Cranfield_collection_HW"
QRY_FILE = f"{DATA_DIR}/cran.qry"
DOC_FILE = f"{DATA_DIR}/cran.all.1400"
STOP_FILE = f"{DATA_DIR}/stop_list.py"
OUT_FILE = "./output.txt"


def load_stopwords(stop_py_path):
    spec = importlib.util.spec_from_file_location("stop_list_mod", stop_py_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return set(w.lower() for w in mod.closed_class_stop_words)


def parse_cran_qry(path):
    """query_id -> query_text"""
    queries = {}
    lines = open(path, "r", encoding="utf-8", errors="ignore").read().splitlines()

    current_text = []
    query_idx = 0
    reading_w = False

    for line in lines:
        if line.startswith(".I"):
            if current_text:
                query_idx += 1
                queries[query_idx] = " ".join(current_text).strip()
                current_text = []
            reading_w = False
        elif line.startswith(".W"):
            reading_w = True
        else:
            if reading_w:
                current_text.append(line)

    if current_text:
        query_idx += 1
        queries[query_idx] = " ".join(current_text).strip()

    return queries


def parse_cran_docs(path):
    """doc_id -> title+abstract text"""
    docs = {}
    lines = open(path, "r", encoding="utf-8", errors="ignore").read().splitlines()

    cur_id = None
    cur_text = []
    current_section = None

    for line in lines:
        if line.startswith(".I"):
            if cur_id is not None:
                docs[cur_id] = " ".join(cur_text).strip()
            cur_id = int(line.split()[1])
            cur_text = []
            current_section = None
        elif line.startswith(".T"):
            current_section = "T"
        elif line.startswith(".W"):
            current_section = "W"
        elif line.startswith(".A") or line.startswith(".B"):
            current_section = "OTHER"
        else:
            if current_section in ("T", "W"):
                cur_text.append(line)

    if cur_id is not None:
        docs[cur_id] = " ".join(cur_text).strip()

    return docs


def clean_tokens(text, stopwords):
    text = text.lower()
    toks = re.findall(r"[a-z]+", text)
    toks = [t for t in toks if t not in stopwords]
    return [simple_stem(t) for t in toks]


def simple_stem(token):
    if len(token) <= 3:
        return token
    if token.endswith("ies") and len(token) > 4:
        return token[:-3] + "y"
    if token.endswith("ing") and len(token) > 5:
        return token[:-3]
    if token.endswith("ed") and len(token) > 4:
        return token[:-2]
    if token.endswith("es") and len(token) > 4:
        return token[:-2]
    if token.endswith("s") and len(token) > 3:
        return token[:-1]
    return token


def compute_idf(token_lists):
    n_items = len(token_lists)
    df = Counter()
    for tokens in token_lists:
        df.update(set(tokens))
    return {word: math.log((n_items + 1) / (count + 1)) for word, count in df.items()}


def tfidf_from_tokens(tokens, idf):
    tf = Counter(tokens)
    return {word: (1.0 + math.log(count)) * idf.get(word, 0.0) for word, count in tf.items()}


def cosine_sparse(vec_a, vec_b):
    if not vec_a or not vec_b:
        return 0.0
    shared_words = set(vec_a.keys()) & set(vec_b.keys())
    dot = sum(vec_a[word] * vec_b[word] for word in shared_words)
    norm_a = math.sqrt(sum(value * value for value in vec_a.values()))
    norm_b = math.sqrt(sum(value * value for value in vec_b.values()))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)


def rank_all(queries, docs, stopwords):
    q_tokens = {qid: clean_tokens(text, stopwords) for qid, text in queries.items()}
    d_tokens = {did: clean_tokens(text, stopwords) for did, text in docs.items()}

    query_idf = compute_idf(list(q_tokens.values()))
    doc_idf = compute_idf(list(d_tokens.values()))

    doc_vecs = {did: tfidf_from_tokens(toks, doc_idf) for did, toks in d_tokens.items()}

    all_rows = []

    for qid in sorted(q_tokens.keys()):
        q_vec = tfidf_from_tokens(q_tokens[qid], query_idf)
        q_words = set(q_vec.keys())

        scored = []
        for did in docs.keys():
            full_doc_vec = doc_vecs[did]
            doc_on_query_words = {w: full_doc_vec[w] for w in q_words if w in full_doc_vec}
            score = cosine_sparse(q_vec, doc_on_query_words)
            scored.append((did, score))

        scored.sort(key=lambda x: x[1], reverse=True)

        non_zero = [(did, score) for did, score in scored if score > 0.0]
        if len(non_zero) >= 100:
            final_scored = non_zero
        else:
            final_scored = scored[:100]

        for did, score in final_scored:
            all_rows.append((qid, did, score))

    return all_rows


def write_output(rows, out_path):
    with open(out_path, "w", encoding="utf-8") as f:
        for qid, did, score in rows:
            f.write(f"{qid} {did} {score:.6f}\n")


def main():
    stopwords = load_stopwords(STOP_FILE)
    queries = parse_cran_qry(QRY_FILE)
    docs = parse_cran_docs(DOC_FILE)

    rows = rank_all(queries, docs, stopwords)
    write_output(rows, OUT_FILE)
    print(f"Done")


if __name__ == "__main__":
    main()
