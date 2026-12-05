
// Add a new product row

function addProduct() {

    const table = document.getElementById("productRows");

    const row = document.createElement("tr");

    row.innerHTML = `
        <td><input type="text" placeholder="Product name"></td>

        <td><input type="number" value="1" min="1" oninput="calculateBill()"></td>

        <td><input type="number" placeholder="Price" min="0" oninput="calculateBill()"></td>

        <td><input type="number" value="0" min="0" max="100" oninput="calculateBill()"></td>

        <td><button onclick="removeProduct(this)">Remove</button></td>
    `;

    table.appendChild(row);

    calculateBill();
}


// Remove a product row

function removeProduct(button) {

    button.parentElement.parentElement.remove();

    calculateBill();
}


// Calculate subtotal, GST and grand total

function calculateBill() {

    const rows = document.querySelectorAll("#productRows tr");

    let subtotal = 0;
    let gstAmount = 0;

    const gstOption = document.getElementById("gstOption").value;

    rows.forEach(function(row) {

        const quantity = Number(row.cells[1].querySelector("input").value) || 0;

        const price = Number(row.cells[2].querySelector("input").value) || 0;

        const gstRate = Number(row.cells[3].querySelector("input").value) || 0;

        const amount = quantity * price;

        subtotal = subtotal + amount;

        if (gstOption === "yes") {

            gstAmount = gstAmount + (amount * gstRate / 100);

        }

    });

    const grandTotal = subtotal + gstAmount;

    document.getElementById("subtotal").textContent = subtotal.toFixed(2);

    document.getElementById("gstAmount").textContent = gstAmount.toFixed(2);

    document.getElementById("grandTotal").textContent = grandTotal.toFixed(2);

}


// Generate invoice and send bill data to Flask

async function generateBill() {

    const customer = document.getElementById("customer").value;

    const phone = document.getElementById("phone").value;

    const date = document.getElementById("billDate").value;

    const rows = document.querySelectorAll("#productRows tr");

    if (customer.trim() === "") {

        alert("Please enter customer name");

        return;

    }

    if (rows.length === 0) {

        alert("Please add at least one product");

        return;

    }

    let productDetails = "";

    let products = [];

    for (let i = 0; i < rows.length; i++) {

        const name = rows[i].cells[0].querySelector("input").value;

        const quantity = Number(rows[i].cells[1].querySelector("input").value);

        const price = Number(rows[i].cells[2].querySelector("input").value);

        const gstRate = Number(rows[i].cells[3].querySelector("input").value);

        if (name.trim() === "") {

            alert("Please enter product name");

            return;

        }

        productDetails += name + " - " + quantity + " x ₹" + price + "\n";

        products.push({
            name: name,
            quantity: quantity,
            price: price,
            gst_rate: gstRate
        });

    }

    const subtotal = document.getElementById("subtotal").textContent;

    const gstAmount = document.getElementById("gstAmount").textContent;

    const grandTotal = document.getElementById("grandTotal").textContent;


    // Display invoice preview

    document.getElementById("previewCustomer").textContent = customer;

    document.getElementById("previewPhone").textContent = phone;

    document.getElementById("previewDate").textContent = date;

    document.getElementById("previewProducts").textContent = productDetails;

    document.getElementById("previewSubtotal").textContent = subtotal;

    document.getElementById("previewGST").textContent = gstAmount;

    document.getElementById("previewTotal").textContent = grandTotal;

    document.getElementById("invoicePreview").style.display = "block";


    // Prepare bill data

    const billData = {
        customer: customer,
        phone: phone,
        date: date,
        products: products,
        subtotal: subtotal,
        gst: gstAmount,
        total: grandTotal
    };


    // Send bill data to Flask

    try {

        const response = await fetch("/save-bill", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(billData)

        });

        if (!response.ok) {

            throw new Error("Server error");

        }

        const result = await response.json();

        alert(result.message);

    }

    catch (error) {

        console.log(error);

        alert("Could not connect to the backend!");

    }

}


// Add the first product automatically

addProduct();
