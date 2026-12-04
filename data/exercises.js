/* Practical coding exercises (Python). Run them in Jupyter, Google Colab or any Python 3 setup
   with numpy, pandas and scikit-learn installed. Each has steps, a hint and a full solution. */
(function () {
  'use strict';
  window.IOAI.EXERCISES = [
    {
      id: 'ex-standardise', title: 'Standardise a matrix without loops', r1: 'Round 1 topic 1', mins: 20,
      goal: 'Given a matrix of 6 students by 3 features (height, mass, age), standardise every column so it has mean 0 and standard deviation 1, using NumPy broadcasting instead of loops.',
      steps: ['Create the matrix `X` with `np.array`.', 'Compute one mean and one standard deviation per column with `axis=0`.', 'Subtract the means and divide by the standard deviations in one line.', 'Check the result: every column mean should be 0 and every standard deviation 1.'],
      hint: '`axis=0` means “go down the rows”, which gives one value per column. Shapes (6, 3) and (3,) broadcast together.',
      code: ['import numpy as np', '', 'X = np.array([[160, 50, 15], [172, 65, 16], [181, 80, 17],', '              [158, 47, 15], [175, 70, 16], [168, 60, 16]], dtype=float)', '', 'mu = X.mean(axis=0)        # one mean per column, shape (3,)', 'sd = X.std(axis=0)         # one standard deviation per column', 'Z = (X - mu) / sd          # broadcasting: (6, 3) with (3,)', '', 'print(Z.mean(axis=0).round(6))   # [0. 0. 0.]', 'print(Z.std(axis=0))             # [1. 1. 1.]'],
      lessons: ['numpy-pandas', 'scaling', 'var-sd']
    },
    {
      id: 'ex-pandas', title: 'Clean a small table with Pandas', r1: 'Round 1 topic 1', mins: 25,
      goal: 'Count the missing values in a student table, fill numeric gaps with each column’s median, and one-hot encode the city column so a model can use it.',
      steps: ['Build the DataFrame.', 'Print `df.isna().sum()` to count missing values per column.', 'Fill `hours` and `score` with their medians.', 'One-hot encode `city` with `pd.get_dummies`.'],
      hint: 'The median is not pulled around by extreme values, so it is a safe default for filling gaps.',
      code: ['import numpy as np', 'import pandas as pd', '', "df = pd.DataFrame({", "    'city':  ['Paris', 'Lyon', 'Paris', 'Nice', 'Lyon'],", "    'hours': [2.0, np.nan, 3.5, 1.0, np.nan],", "    'score': [61, 70, np.nan, 52, 66],", '})', 'print(df.isna().sum())', '', "for col in ['hours', 'score']:", '    df[col] = df[col].fillna(df[col].median())', '', "df = pd.get_dummies(df, columns=['city'])", 'print(df)'],
      lessons: ['numpy-pandas', 'preprocessing', 'feature-eng']
    },
    {
      id: 'ex-linreg-gd', title: 'Linear regression with gradient descent', r1: 'Round 1 topics 2 and 4', mins: 35,
      goal: 'Fit y = w·x + b to noisy data with your own gradient descent loop, then compare the result with the exact least-squares answer.',
      steps: ['Generate 50 points from y = 3x + 4 plus noise.', 'Start from w = 0, b = 0 and choose a learning rate.', 'In a loop: predict, compute the error, compute both gradients of the mean squared error, update w and b.', 'Compare with `np.linalg.lstsq`.'],
      hint: 'For MSE = mean((ŷ − y)²): ∂/∂w = 2·mean((ŷ − y)·x) and ∂/∂b = 2·mean(ŷ − y). If the numbers blow up, lower the learning rate.',
      code: ['import numpy as np', '', 'rng = np.random.default_rng(0)', 'x = rng.uniform(0, 10, 50)', 'y = 3 * x + 4 + rng.normal(0, 1, 50)', '', 'w, b, lr = 0.0, 0.0, 0.01', 'for epoch in range(2000):', '    y_hat = w * x + b', '    error = y_hat - y', '    dw = 2 * np.mean(error * x)   # ∂MSE/∂w', '    db = 2 * np.mean(error)       # ∂MSE/∂b', '    w -= lr * dw', '    b -= lr * db', '', 'A = np.column_stack([x, np.ones_like(x)])', 'print(w, b)                                  # close to 3 and 4', 'print(np.linalg.lstsq(A, y, rcond=None)[0])  # exact least squares'],
      lessons: ['linreg', 'gd', 'derivatives']
    },
    {
      id: 'ex-metrics', title: 'Train a classifier and report its metrics', r1: 'Round 1 topics 2 and 3', mins: 30,
      goal: 'Split a real dataset into training and test sets, train a scaled logistic regression, and report accuracy, precision, recall and F1 on the test set.',
      steps: ['Load the breast cancer dataset from scikit-learn.', 'Split 80/20 with `stratify=y` and a fixed `random_state`.', 'Build a pipeline: `StandardScaler` then `LogisticRegression`.', 'Fit on the training set only, predict on the test set, print the four metrics.'],
      hint: 'Putting the scaler inside the pipeline means it learns its means and standard deviations from the training set only, which avoids leakage.',
      code: ['from sklearn.datasets import load_breast_cancer', 'from sklearn.model_selection import train_test_split', 'from sklearn.pipeline import make_pipeline', 'from sklearn.preprocessing import StandardScaler', 'from sklearn.linear_model import LogisticRegression', 'from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score', '', 'X, y = load_breast_cancer(return_X_y=True)', 'X_train, X_test, y_train, y_test = train_test_split(', '    X, y, test_size=0.2, stratify=y, random_state=42)', '', 'model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))', 'model.fit(X_train, y_train)', 'pred = model.predict(X_test)', '', "print('accuracy ', accuracy_score(y_test, pred))", "print('precision', precision_score(y_test, pred))", "print('recall   ', recall_score(y_test, pred))", "print('F1       ', f1_score(y_test, pred))"],
      lessons: ['splits', 'logreg', 'metrics', 'sklearn']
    },
    {
      id: 'ex-roc', title: 'Confusion matrices at different thresholds, and AUC', r1: 'Round 1 topic 3', mins: 25,
      goal: 'Continue from the previous exercise. Print the confusion matrix, the ROC AUC, and how the counts change when the decision threshold moves.',
      steps: ['Get probabilities with `predict_proba(X_test)[:, 1]`.', 'Print `confusion_matrix(y_test, pred)`.', 'Print `roc_auc_score(y_test, proba)`.', 'For thresholds 0.3, 0.5 and 0.7, turn probabilities into labels and print TN, FP, FN, TP.'],
      hint: 'Lowering the threshold predicts “positive” more often: recall rises, precision usually falls.',
      code: ['from sklearn.metrics import confusion_matrix, roc_auc_score', '', 'proba = model.predict_proba(X_test)[:, 1]', 'print(confusion_matrix(y_test, pred))   # rows: true class, columns: predicted class', "print('AUC', roc_auc_score(y_test, proba))", '', 'for t in (0.3, 0.5, 0.7):', '    labels = (proba >= t).astype(int)', '    tn, fp, fn, tp = confusion_matrix(y_test, labels).ravel()', "    print(t, 'TN', tn, 'FP', fp, 'FN', fn, 'TP', tp)"],
      lessons: ['roc', 'metrics']
    },
    {
      id: 'ex-trees', title: 'Watch a decision tree overfit', r1: 'Round 1 topics 2 and 3', mins: 30,
      goal: 'Train decision trees of increasing depth and compare training accuracy with cross-validated accuracy. Then compare the best tree with a random forest.',
      steps: ['Reuse `X_train` and `y_train` from the metrics exercise.', 'For depths 1, 2, 3, 5, 8 and unlimited, print training accuracy and 5-fold cross-validation accuracy.', 'Note where the gap between the two starts to grow.', 'Train a random forest and print its cross-validation accuracy.'],
      hint: 'Training accuracy keeps rising with depth; cross-validated accuracy stops improving. The growing gap is overfitting.',
      code: ['from sklearn.tree import DecisionTreeClassifier', 'from sklearn.ensemble import RandomForestClassifier', 'from sklearn.model_selection import cross_val_score', '', 'for depth in [1, 2, 3, 5, 8, None]:', '    tree = DecisionTreeClassifier(max_depth=depth, random_state=0)', '    train_acc = tree.fit(X_train, y_train).score(X_train, y_train)', '    cv_acc = cross_val_score(tree, X_train, y_train, cv=5).mean()', '    print(depth, round(train_acc, 3), round(cv_acc, 3))', '', 'forest = RandomForestClassifier(n_estimators=300, random_state=0)', "print('forest', cross_val_score(forest, X_train, y_train, cv=5).mean().round(3))"],
      lessons: ['trees', 'forests', 'fit', 'cv']
    },
    {
      id: 'ex-kmeans', title: 'K-means from scratch and the elbow method', r1: 'Round 1 topic 2', mins: 40,
      goal: 'Write K-means yourself with NumPy, run it for K = 1 to 6 on data with three blobs, and find the elbow in the inertia values.',
      steps: ['Generate three blobs of 50 points.', 'Pick K random points as starting centroids.', 'Repeat: assign each point to its nearest centroid, then move each centroid to the mean of its points, until the centroids stop moving.', 'Compute the inertia (sum of squared distances to the assigned centroid) for each K.'],
      hint: '`X[:, None, :] - C[None, :, :]` has shape (n, K, 2): every point minus every centroid, without a loop.',
      code: ['import numpy as np', '', 'rng = np.random.default_rng(1)', 'X = np.vstack([rng.normal(c, 0.5, size=(50, 2)) for c in [(0, 0), (4, 0), (2, 3)]])', '', 'def kmeans(X, k, steps=100, seed=0):', '    rng = np.random.default_rng(seed)', '    C = X[rng.choice(len(X), k, replace=False)]', '    for _ in range(steps):', '        d = ((X[:, None, :] - C[None, :, :]) ** 2).sum(axis=2)   # (n, k) squared distances', '        labels = d.argmin(axis=1)', '        newC = np.array([X[labels == j].mean(axis=0) if np.any(labels == j) else C[j]', '                         for j in range(k)])', '        if np.allclose(newC, C):', '            break', '        C = newC', '    inertia = ((X - C[labels]) ** 2).sum()', '    return labels, C, inertia', '', 'for k in range(1, 7):', '    print(k, round(kmeans(X, k)[2], 1))   # look for the bend at k = 3'],
      lessons: ['kmeans', 'clustering', 'norms']
    },
    {
      id: 'ex-pca', title: 'Reduce 13 features to 2 with PCA', r1: 'Round 1 topic 2', mins: 25,
      goal: 'Standardise the wine dataset, fit PCA, read the explained variance ratios, and project the data to two dimensions for a scatter plot.',
      steps: ['Load the wine dataset (13 features).', 'Standardise it.', 'Fit `PCA()` and print the explained variance ratio and its running total.', 'Project to 2 components and check the shape.'],
      hint: 'Without standardising, the feature with the largest numbers (proline) dominates the first component.',
      code: ['from sklearn.datasets import load_wine', 'from sklearn.preprocessing import StandardScaler', 'from sklearn.decomposition import PCA', '', 'X, y = load_wine(return_X_y=True)', 'Z = StandardScaler().fit_transform(X)', '', 'pca = PCA().fit(Z)', 'print(pca.explained_variance_ratio_.round(3))', 'print(pca.explained_variance_ratio_.cumsum().round(3))', '', 'X2 = PCA(n_components=2).fit_transform(Z)   # 13 features down to 2', 'print(X2.shape)                             # (178, 2)'],
      lessons: ['pca', 'eigen', 'scaling']
    }
  ];
})();
