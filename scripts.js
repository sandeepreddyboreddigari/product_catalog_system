const backendUrl = "http://127.0.0.1:5002";
let allProducts = [];

// Fetch and display products
async function getProducts() {
  try {
    const res = await fetch(`${backendUrl}/get_products`);
    allProducts = await res.json();
    displayProducts(allProducts);
  } catch (err) {
    console.error("Failed to load products:", err);
  }
}

function displayProducts(products) {
  const container = document.getElementById("product-list");
  container.innerHTML = "";
  if (products.length === 0) {
    container.innerHTML = "<p style='text-align:center;'>No products found 🫙</p>";
    return;
  }

  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <h3>${p.name}</h3>
      <p><strong>💰 Price:</strong> ₹${p.price}</p>
      <p><strong>🏷 Category:</strong> ${p.category || "—"}</p>
      <p><strong>📝 Description:</strong> ${p.description || "—"}</p>
      <div class="action-buttons">
        <button class="edit-btn" onclick="editProduct('${p._id}')">✏️ Edit</button>
        <button class="delete-btn" onclick="deleteProduct('${p._id}')">🗑 Delete</button>
      </div>
    `;
    container.appendChild(card);
  });
}

// Add product
async function addProduct() {
  const name = document.getElementById("name").value.trim();
  const price = document.getElementById("price").value.trim();
  const category = document.getElementById("category").value.trim();
  const description = document.getElementById("description").value.trim();

  if (!name || !price) {
    alert("⚠️ Product name and price are required!");
    return;
  }

  try {
    const res = await fetch(`${backendUrl}/add_product`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price, category, description })
    });
    if (!res.ok) throw new Error("Failed to add product");

    document.querySelectorAll("input").forEach(i => (i.value = ""));
    getProducts();
  } catch (err) {
    console.error(err);
  }
}

// Edit product
async function editProduct(id) {
  const product = allProducts.find(p => p._id === id);
  if (!product) return;

  const newName = prompt("Edit Product Name:", product.name);
  if (newName === null) return; // Cancel

  const newPrice = prompt("Edit Price (₹):", product.price);
  if (newPrice === null) return;

  const newCategory = prompt("Edit Category:", product.category || "");
  if (newCategory === null) return;

  const newDescription = prompt("Edit Description:", product.description || "");
  if (newDescription === null) return;

  try {
    const res = await fetch(`${backendUrl}/update_product/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        price: newPrice,
        category: newCategory,
        description: newDescription
      })
    });
    if (!res.ok) throw new Error("Failed to update product");
    getProducts();
  } catch (err) {
    console.error("Update failed:", err);
  }
}

// Delete product
async function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;
  try {
    await fetch(`${backendUrl}/delete_product/${id}`, { method: "DELETE" });
    getProducts();
  } catch (err) {
    console.error("Failed to delete:", err);
  }
}

// Search functionality
function searchProducts() {
  const query = document.getElementById("search").value.toLowerCase();
  const filtered = allProducts.filter(
    p =>
      p.name.toLowerCase().includes(query) ||
      (p.category && p.category.toLowerCase().includes(query))
  );
  displayProducts(filtered);
}

window.onload = getProducts;
