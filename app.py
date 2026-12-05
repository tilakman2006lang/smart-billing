
import json
import os

from flask import Flask, render_template, request, jsonify

app = Flask(__name__)


# Dashboard
@app.route("/")
def home():
    return render_template("index.html")


# Create Bill page
@app.route("/create-bill")
def create_bill():
    return render_template("create_bill.html")


# Save Bill
@app.route("/save-bill", methods=["POST"])
def save_bill():

    data = request.get_json()

    if os.path.exists("bills.json"):

        with open("bills.json", "r") as file:
            bills = json.load(file)

    else:
        bills = []

    bills.append(data)

    with open("bills.json", "w") as file:
        json.dump(bills, file, indent=4)

    return jsonify({
        "message": "Bill saved successfully!"
    })


# Start Flask server
if __name__ == "__main__":
    app.run(debug=True)
