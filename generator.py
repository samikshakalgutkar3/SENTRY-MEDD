
import random
import requests

API_URL = "http://127.0.0.1:8000/analyze"

departments = ["Cardiology", "Emergency", "Radiology", "Neurology", "Pediatrics"]
roles = ["Doctor", "Nurse", "Technician", "Intern"]

def generate_event():
    is_demo_anomaly = random.random() < 0.20

    if is_demo_anomaly:
        event = {
            "staff_id": f"DEMO-{random.randint(100, 999)}",
            "department": random.choice(departments),
            "access_time": random.choice([1, 2, 3, 23]),
            "records_accessed": random.randint(35, 60),
            "device": "unknown",
            "role": random.choice(["Intern", "Technician"]),
            "emergency_access": False
        }
    else:
        event = {
            "staff_id": f"DEMO-{random.randint(100, 999)}",
            "department": random.choice(departments),
            "access_time": random.randint(8, 17),
            "records_accessed": random.randint(1, 8),
            "device": "registered-demo-device",
            "role": random.choice(["Doctor", "Nurse"]),
            "emergency_access": False
        }

    return event


if __name__ == "__main__":
    for i in range(10):
        event = generate_event()

        try:
            response = requests.post(API_URL, json=event, timeout=5)
            response.raise_for_status()
            print(f"Event {i + 1}: {response.json()}")
        except requests.RequestException as error:
            print(f"Event {i + 1} failed: {error}")
