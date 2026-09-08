# News classification

CSCI-UA 469 group project comparing TF-IDF baselines with fine-tuned BERT on AG News. This is a curated copy of the shared project; individual contributions are not separated. The original MIT license is retained.

Run from this directory in a separate Python environment:

```sh
python3 -m pip install -r requirements.txt
python3 src/baseline_models.py
python3 src/bert_model.py
python3 src/overlap_analysis.py
python3 src/plot.py
```

The scripts download AG News through Hugging Face. BERT also downloads pretrained model weights and requires substantial training time. Original dependency pins are preserved; full model training was not rerun for this archive.

`results/csv/` contains the original aggregate metrics and confusion matrices. Raw article predictions, experiment metadata, model checkpoints, and presentations are omitted. Run both models before regenerating the overlap analysis.

| Model | Archived test accuracy |
| --- | ---: |
| Most frequent | 0.2500 |
| Naive Bayes | 0.9024 |
| Logistic regression | 0.9180 |
| BERT | 0.9425 |

These are results from the original group run, not a new validation run. Source: [shared project](https://github.com/kechavious/News-Topic-Classification-Using-Machine-Learning-and-Transformer-Based-Models).
