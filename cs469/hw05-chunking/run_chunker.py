#!/usr/bin/env python3

import argparse
from pathlib import Path

import numpy as np
from sklearn.feature_extraction import FeatureHasher
from sklearn.linear_model import SGDClassifier

from build_features import iter_sents, make_feats


chunk_tags = np.array(["B-NP", "I-NP", "O"])


def make_feature_map(sent, idx, prev_bio, use_prev_bio):
    feats = {}
    for feat in make_feats(sent, idx):
        if feat == "PREV_BIO=@@":
            if not use_prev_bio:
                continue
            feat = f"PREV_BIO={prev_bio}"
        feats[feat] = 1
    return feats


def stream_training_examples(path: Path, max_tokens=None, use_prev_bio=False):
    seen = 0
    for sent in iter_sents(path, has_labels=True):
        prev_bio = "#"
        for idx, token in enumerate(sent):
            if max_tokens is not None and seen >= max_tokens:
                return
            yield make_feature_map(sent, idx, prev_bio, use_prev_bio), token["bio"]
            prev_bio = token["bio"]
            seen += 1


def fit_model(
    train_path: Path,
    epochs: int,
    batch_size: int,
    n_features: int,
    alpha: float,
    max_tokens=None,
    use_prev_bio=False,
):
    hasher = FeatureHasher(n_features=n_features, input_type="dict", alternate_sign=False)
    clf = SGDClassifier(
        loss="log_loss",
        penalty="l2",
        alpha=alpha,
        average=True,
        random_state=0,
    )

    did_first_fit = False
    for epoch in range(epochs):
        batch_feats = []
        batch_labels = []
        seen = 0
        print(f"Epoch {epoch + 1}/{epochs}")

        for feats, label in stream_training_examples(
            train_path,
            max_tokens=max_tokens,
            use_prev_bio=use_prev_bio,
        ):
            batch_feats.append(feats)
            batch_labels.append(label)
            if len(batch_feats) >= batch_size:
                X = hasher.transform(batch_feats)
                y = np.array(batch_labels)
                if not did_first_fit:
                    clf.partial_fit(X, y, classes=chunk_tags)
                    did_first_fit = True
                else:
                    clf.partial_fit(X, y)
                seen += len(batch_feats)
                print(f"  seen {seen} tokens", flush=True)
                batch_feats = []
                batch_labels = []

        if batch_feats:
            X = hasher.transform(batch_feats)
            y = np.array(batch_labels)
            if not did_first_fit:
                clf.partial_fit(X, y, classes=chunk_tags)
                did_first_fit = True
            else:
                clf.partial_fit(X, y)
            seen += len(batch_feats)
            print(f"  seen {seen} tokens", flush=True)

    return clf, hasher


def tag_sentence(clf, hasher, sent, use_prev_bio):
    if not use_prev_bio:
        feature_rows = [make_feature_map(sent, idx, "#", False) for idx, _ in enumerate(sent)]
        X = hasher.transform(feature_rows)
        tags = clf.predict(X)
        return list(zip((token["word"] for token in sent), tags))

    tags = []
    prev_bio = "#"
    for idx, token in enumerate(sent):
        feats = make_feature_map(sent, idx, prev_bio, True)
        X = hasher.transform([feats])
        tag = clf.predict(X)[0]
        tags.append((token["word"], tag))
        prev_bio = tag
    return tags


def write_predictions(clf, hasher, input_path: Path, output_path: Path, use_prev_bio):
    with output_path.open("w", encoding="utf-8") as outfile:
        for sent in iter_sents(input_path, has_labels=False):
            if not sent:
                outfile.write("\n")
                continue
            for word, tag in tag_sentence(clf, hasher, sent, use_prev_bio):
                outfile.write(f"{word}\t{tag}\n")
            outfile.write("\n")


def main():
    parser = argparse.ArgumentParser(description="Quick chunker trainer/tagger.")
    parser.add_argument("--train", required=True, help="Training .pos-chunk file")
    parser.add_argument("--dev", help="Development .pos file to tag")
    parser.add_argument("--test", help="Test .pos file to tag")
    parser.add_argument("--dev-output", default="response.chunk")
    parser.add_argument("--test-output", default="WSJ_23.chunk")
    parser.add_argument("--epochs", type=int, default=2)
    parser.add_argument("--batch-size", type=int, default=20000)
    parser.add_argument("--n-features", type=int, default=2**20)
    parser.add_argument("--alpha", type=float, default=1e-6)
    parser.add_argument("--max-train-tokens", type=int, default=None)
    parser.add_argument("--use-prev-bio", action="store_true")
    args = parser.parse_args()

    clf, hasher = fit_model(
        Path(args.train),
        epochs=args.epochs,
        batch_size=args.batch_size,
        n_features=args.n_features,
        alpha=args.alpha,
        max_tokens=args.max_train_tokens,
        use_prev_bio=args.use_prev_bio,
    )

    if args.dev:
        write_predictions(
            clf,
            hasher,
            Path(args.dev),
            Path(args.dev_output),
            args.use_prev_bio,
        )
        print(f"saved dev output -> {args.dev_output}")

    if args.test:
        write_predictions(
            clf,
            hasher,
            Path(args.test),
            Path(args.test_output),
            args.use_prev_bio,
        )
        print(f"saved test output -> {args.test_output}")


if __name__ == "__main__":
    main()
