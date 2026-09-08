#!/usr/bin/env python3

import argparse
import re
from pathlib import Path


def pos_bucket(pos: str) -> str:
    if pos.startswith("NN"):
        return "NOUN"
    if pos.startswith("JJ"):
        return "ADJ"
    if pos == "CD":
        return "NUM"
    if pos in {"IN", "TO"}:
        return "PREP"
    if pos.startswith("VB"):
        return "VERB"
    if pos in {"DT", "PDT", "WDT"}:
        return "DET"
    if pos in {"RB", "RBR", "RBS"}:
        return "ADV"
    return "OTHER"


def shape(token: str) -> str:
    pieces = []
    for ch in token:
        if ch.isupper():
            pieces.append("X")
        elif ch.islower():
            pieces.append("x")
        elif ch.isdigit():
            pieces.append("d")
        else:
            pieces.append(ch)
    shape = "".join(pieces)
    return re.sub(r"(.)\1+", r"\1", shape)


def parse_sent(lines, has_labels):
    sent = []
    for line in lines:
        fields = line.rstrip("\n").split("\t")
        if has_labels:
            word, pos, bio = fields
            sent.append({"word": word, "pos": pos, "bio": bio})
        else:
            word, pos = fields
            sent.append({"word": word, "pos": pos})
    return sent


def iter_sents(path: Path, has_labels: bool):
    current = []
    with path.open("r", encoding="utf-8") as infile:
        for raw_line in infile:
            line = raw_line.rstrip("\n")
            if line == "":
                yield parse_sent(current, has_labels)
                current = []
            else:
                current.append(raw_line)
        if current:
            yield parse_sent(current, has_labels)


def tok_at(sent, idx):
    if 0 <= idx < len(sent):
        return sent[idx]
    return None


def add_ctx(features, prefix, token):
    if token is None:
        features.append(f"{prefix}_BOUNDARY=1")
        return

    word = token["word"]
    lower = word.lower()
    pos = token["pos"]

    features.extend(
        [
            f"{prefix}_WORD={word}",
            f"{prefix}_LOWER={lower}",
            f"{prefix}_POS={pos}",
            f"{prefix}_SHAPE={shape(word)}",
        ]
    )


def make_feats(sent, idx):
    token = sent[idx]
    word = token["word"]
    lower = word.lower()
    pos = token["pos"]

    prev1 = tok_at(sent, idx - 1)
    prev2 = tok_at(sent, idx - 2)
    next1 = tok_at(sent, idx + 1)
    next2 = tok_at(sent, idx + 2)

    features = [
        "BIAS=1",
        f"WORD={word}",
        f"LOWER={lower}",
        f"POS={pos}",
        f"POS_BUCKET={pos_bucket(pos)}",
        f"WORD_POS={lower}|{pos}",
        f"SHAPE={shape(word)}",
        f"LEN={min(len(word), 10)}",
        f"IS_TITLE={int(word.istitle())}",
        f"IS_UPPER={int(word.isupper())}",
        f"IS_LOWER={int(word.islower())}",
        f"HAS_DIGIT={int(any(ch.isdigit() for ch in word))}",
        f"HAS_HYPHEN={int('-' in word)}",
        "HAS_APOSTROPHE=" + str(int("'" in word)),
        f"IS_PUNCT={int(all(not ch.isalnum() for ch in word))}",
        "PREV_BIO=@@",
    ]

    for size in range(1, 5):
        if len(lower) >= size:
            features.append(f"PREF{size}={lower[:size]}")
            features.append(f"SUFF{size}={lower[-size:]}")

    add_ctx(features, "PREV1", prev1)
    add_ctx(features, "PREV2", prev2)
    add_ctx(features, "NEXT1", next1)
    add_ctx(features, "NEXT2", next2)

    if prev1 is not None:
        features.append(f"PREV1_POS+POS={prev1['pos']}|{pos}")
        features.append(f"PREV1_BUCKET+BUCKET={pos_bucket(prev1['pos'])}|{pos_bucket(pos)}")
        features.append(f"PREV1_LOWER+LOWER={prev1['word'].lower()}|{lower}")
    if next1 is not None:
        features.append(f"POS+NEXT1_POS={pos}|{next1['pos']}")
        features.append(f"BUCKET+NEXT1_BUCKET={pos_bucket(pos)}|{pos_bucket(next1['pos'])}")
        features.append(f"LOWER+NEXT1_LOWER={lower}|{next1['word'].lower()}")
    if prev1 is not None and next1 is not None:
        features.append(
            f"PREV1_POS+POS+NEXT1_POS={prev1['pos']}|{pos}|{next1['pos']}"
        )

    if idx == 0:
        features.append("BOS=1")
    if idx == 1:
        features.append("SECOND=1")
    if idx == len(sent) - 1:
        features.append("EOS=1")
    if idx == len(sent) - 2:
        features.append("SECOND_LAST=1")

    return features


def dump_features(input_path: Path, output_path: Path, has_labels: bool):
    with output_path.open("w", encoding="utf-8") as outfile:
        for sent in iter_sents(input_path, has_labels):
            if not sent:
                outfile.write("\n")
                continue

            for idx, token in enumerate(sent):
                fields = [token["word"], *make_feats(sent, idx)]
                if has_labels:
                    fields.append(token["bio"])
                outfile.write("\t".join(fields) + "\n")
            outfile.write("\n")


def main():
    parser = argparse.ArgumentParser(description="Build chunking feature files.")
    parser.add_argument("input_path")
    parser.add_argument("output_path")
    parser.add_argument(
        "--train",
        action="store_true",
        help="Input file has gold BIO tags in col 3.",
    )
    args = parser.parse_args()

    dump_features(Path(args.input_path), Path(args.output_path), has_labels=args.train)


if __name__ == "__main__":
    main()
