# CSCI-UA 469 · Natural Language Processing

| Assignment | Language | Topic |
| --- | --- | --- |
| [HW 03](hw03-hmm/) | Python | Bigram HMM part-of-speech tagging with Viterbi decoding |
| [HW 04](hw04-retrieval/) | Python | TF-IDF document retrieval on Cranfield |
| [HW 05](hw05-chunking/) | Python | Feature-based noun-phrase chunking |
| [Final project](final-news-classification/) | Python | TF-IDF baselines and BERT news classification · group project |

HW 03 and HW 04 use the Python standard library. HW 05 requires NumPy and scikit-learn. Run commands from the relevant assignment directory. Course corpora and generated predictions are not included.

**HW 03:** supply a training file with `word<TAB>tag` rows and blank lines between sentences, and an input file with one word per line:

```sh
python3 hmm.py train.pos input.words output.pos
```

**HW 04:** supply `Cranfield_collection_HW/cran.qry` and `Cranfield_collection_HW/cran.all.1400`. The course stop-word helper is retained in that directory.

```sh
python3 retrieval.py
```

**HW 05:** supply a training file with word/POS/BIO columns and a development file with word/POS columns, separated by whitespace, with blank lines between sentences:

```sh
python3 -m pip install -r hw05-chunking/requirements.txt  # from this course directory
cd hw05-chunking
python3 run_chunker.py --train train.pos-chunk --dev dev.pos --dev-output response.chunk
```

`build_features.py` also exports features for the original course pipeline. Training corpora and the instructor's Java maximum-entropy tools are omitted.
