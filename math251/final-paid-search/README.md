# Paid-search budget allocation

Allocate a fixed advertising budget using smoothed profit-per-dollar estimates, per-group caps, and minimum-spend floors. Includes sensitivity sweeps and a leave-one-month-out pseudo-backtest.

From this directory:

```sh
python3 -m pip install -r requirements.txt
python3 src/paid_search_profit_model.py
python3 src/make_figures.py
```

Tables are written to `outputs/metrics/` and figures to `outputs/plots/`. The dataset has 190 aggregate campaign rows covering five months; it contains no customer-level records. Source: [Shopping Mall Paid Search Campaign Dataset](https://www.kaggle.com/datasets/marceaxl82/shopping-mall-paid-search-campaign-dataset).

This coursework is also available in the existing [standalone repository](https://github.com/Bruscheto/MATH-UA-251-Final-Project). Reports, drafts, and duplicate notebook versions are omitted here.
