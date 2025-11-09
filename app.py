from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId

app = Flask(__name__)
CORS(app)

# MongoDB connection
client = MongoClient("mongodb://127.0.0.1:27017")
db = client["product_db"]
products = db["products"]

@app.route("/get_products", methods=["GET"])
def get_products():
    items = list(products.find())
    for i in items:
        i["_id"] = str(i["_id"])
    return jsonify(items)

@app.route("/add_product", methods=["POST"])
def add_product():
    data = request.json
    if not data.get("name") or not data.get("price"):
        return jsonify({"error": "Missing name or price"}), 400
    new_item = {
        "name": data["name"],
        "price": data["price"],
        "category": data.get("category", ""),
        "description": data.get("description", "")
    }
    result = products.insert_one(new_item)
    new_item["_id"] = str(result.inserted_id)
    return jsonify(new_item), 201

@app.route("/update_product/<id>", methods=["PUT"])
def update_product(id):
    data = request.json
    update_data = {k: v for k, v in data.items() if v}
    result = products.update_one({"_id": ObjectId(id)}, {"$set": update_data})
    if result.matched_count == 0:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"message": "Updated successfully"}), 200

@app.route("/delete_product/<id>", methods=["DELETE"])
def delete_product(id):
    result = products.delete_one({"_id": ObjectId(id)})
    if result.deleted_count == 0:
        return jsonify({"error": "Product not found"}), 404
    return jsonify({"message": "Deleted successfully"}), 200

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5002, debug=True)
