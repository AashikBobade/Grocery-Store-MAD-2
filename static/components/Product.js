export default{
    template: `<div class="product-card card" style="max-width: 300px; flex-shrink: 0; margin-right: 20px;">
        <div class="card-body">
            <h6 class="card-title">{{ product.pro_name }}</h6>
            <p>Price: {{ product.rate }}{{ product.unit }}</p>
            <p v-if="product.quantity == 0">Stock: Unavailable</p>
            <p v-else>Stock: {{ product.quantity }}</p>
            <p>Date of Expiry: {{ product.doe }}</p>
        </div>
        <div class="card-footer">
            <button class="btn btn-primary" v-if="role=='user'" @click="openBuyModal">Buy</button>
            <button class="btn btn-info" v-if="role === 'admin' || role === 'manager'" @click="openEditModal(product)">Edit</button>
            <button class="btn btn-danger" v-if="role === 'admin' || role === 'manager'" @click="openDeleteModal(product)">Delete</button>
        </div>

        <!-- Buy Modal -->
        <div class="modal" id="buyModal" tabindex="-1" role="dialog" v-if="showModal">
            <div class="modal-dialog" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Buy {{ product.pro_name }}</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close" @click="closeBuyModal">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form @submit.prevent="addToCart">
                            <div class="form-group">
                                <p>Price: {{ product.rate }}{{ product.unit }}</p>
                                <label for="quantity">Quantity</label>
                                <input type="number" class="form-control" id="quantity" v-model="quantity" min="1" required>
                            </div>
                            <button type="submit" class="btn btn-primary">Add To Cart</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="productToEdit" class="modal">
            <h2>Edit Product: </h2>
            <form @submit.prevent="editProduct">
                <label for="pro_name">Product Name:</label>
                <input id="pro_name" v-model="productToEdit.pro_name" required>
                <label for="rate">Rate:</label>
                <input id="rate" v-model="productToEdit.rate" required>
                <label for="unit">Unit:</label>
                <select id="unit" v-model="productToEdit.unit" required>
                    <option disabled value="">Select unit</option>
                    <option value="₹/kg">₹/kg</option>
                    <option value="₹/liter">₹/liter</option>
                    <option value="₹/dozen">₹/dozen</option>
                    <option value="₹/unit">₹/unit</option>
                </select>
                <label for="doe">Date of Expiry:</label>
                <input id="doe" type="date" v-model="productToEdit.doe" required>
                <label for="quantity">Quantity:</label>
                <input id="quantity" type="number" v-model="productToEdit.quantity" required>
                <button class="btn btn-info" type="submit">Save</button>
            </form>
            <button class="btn btn-secondary" @click="productToEdit = null">Close</button>
        </div>

        <div v-if="productToDelete" class="modal">
            <h2>Delete Product</h2>
            <p>Are you sure you want to delete this product?</p>
            <button class="btn btn-danger" @click="deleteProduct(productToDelete.pro_id)">Yes</button>
            <button class="btn btn-secondary" @click="productToDelete = null">No</button>
        </div>

    </div>`,
    props:['product'],

    data(){
        return{
            role: localStorage.getItem('role'),
            authToken: localStorage.getItem('auth-token'),
            quantity: 1,
            showModal: false,
            productToEdit: null,
            productToDelete: null,

        }
    },

    methods: {
        openBuyModal() {
            this.showModal = true;
        },
        closeBuyModal() {
            this.showModal = false;
        },

        async addToCart() {
            const res = await fetch(`/api/add_to_cart`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authentication-Token': this.authToken,
                },
                body: JSON.stringify({
                    product_id: this.product.pro_id,
                    quantity: this.quantity,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                alert('Added to cart successfully');
                this.closeBuyModal();
            } else {
                alert(data.message);
            }
        },

        openEditModal(product) {
            this.productToEdit = product;
            console.log(this.productToEdit);
        },

        async editProduct() {
            const response = await fetch(`/api/product/${this.productToEdit.pro_id}`, {
                method: 'PUT',
                headers: {
                    'Authentication-Token': this.authToken,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(this.productToEdit),
            });
            if (response.ok) {
                this.productToEdit = null;
            }
        },

        openDeleteModal(product) {
            this.productToDelete = product;
        },

        async deleteProduct(pro_id) {
            try {
                if (!confirm(`Are you sure you want to delete ${this.productToDelete.pro_name}?`)) {
                    return;
                }
                const res = await fetch(`/api/product/${this.productToDelete.pro_id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authentication-Token': this.authToken,
                    },
                });
        
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                } 
                this.productToDelete = null;
                // this.getProducts();

            } catch (error) {
                console.error('Error deleting product:', error);
            }
        },
    },
}