import numpy as np
from sklearn.ensemble import IsolationForest

# Synthetic demonstration data only
training_data = np.array([
    [9, 5, 0], [10, 4, 0], [11, 6, 0],
    [12, 5, 0], [13, 7, 0], [14, 4, 0],
    [9, 8, 0], [10, 6, 0], [11, 5, 0],
    [12, 8, 0], [13, 6, 0], [14, 7, 0],
    [9, 4, 0], [10, 5, 0], [11, 7, 0],
    [12, 6, 0], [13, 5, 0], [14, 8, 0]
])

model = IsolationForest(
    contamination=0.15,
    random_state=42
)

model.fit(training_data)


def detect_ml_anomaly(access_time, records_accessed, emergency_access):
    sample = np.array([[
        access_time,
        records_accessed,
        int(emergency_access)
    ]])

    prediction = model.predict(sample)[0]
    score = model.decision_function(sample)[0]

    return {
        "ml_anomaly": prediction == -1,
        "ml_score": round(float(score), 4),
        "ml_status": "ANOMALY" if prediction == -1 else "NORMAL"
    }