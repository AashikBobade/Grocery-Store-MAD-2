export default{
    template: `
        <div>
            <div class='d-flex justify-content-center' style="margin-top: 25vh">
                <div class="mb-3 p-5 bg-light" style="max-width: 400px; margin: 0 auto;">
                    <input type="text" placeholder="Product name" v-model="product.pro_name" class="form-control mb-3" />
                    <input type="text" placeholder="Rate" v-model="product.rate" class="form-control mb-3" />
                    
                    <label for="unit">Unit:</label>
                    <select id="unit" class="form-control mb-3" v-model="product.unit">
                        <option disabled value="">Select unit</option>
                        <option value="₹/kg">₹/kg</option>
                        <option value="₹/liter">₹/liter</option>
                        <option value="₹/dozen">₹/dozen</option>
                        <option value="₹/unit">₹/unit</option>
                    </select>
                    
                    <div>
                        <input type="date" v-model="product.doe" class="form-control mb-3" />
                    </div>
                    <input type="text" placeholder="Quantity" v-model="product.quantity" class="form-control mb-3" />
                    <button class="btn btn-success" @click="createProduct">Create Product</button>
                    </div>
            </div>
        </div>
    `,

    data() {
        return {
        product: {
            pro_name: null,
            rate: null,
            unit: null,
            doe: null,
            quantity: null,
            cat_id: this.$route.params.cat_id, // Retrieve the category ID from the route parameters
        },
        token: localStorage.getItem('auth-token'),
        }
    },

    methods: {
        async createProduct() {
            console.log(this.product); // Log the product data
            const res = await fetch('/api/product', {
                method: 'POST',
                headers: {
                    'Authentication-Token': this.token,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(this.product),
            })
    
            const data = await res.json()
            console.log(data); // Log the server response
            if (res.ok) {
                alert(data.message)
            } else {
                alert('Failed to create product: ' + data.message)
            }
        },
    },
}