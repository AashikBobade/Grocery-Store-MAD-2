import UserHome from "./UserHome.js"
import ManagerHome from "./ManagerHome.js"
import AdminHome from "./AdminHome.js"
import Category from "./Category.js"
import Product from "./Product.js"


export default {
    template: `<div>
        <AdminHome v-if="userRole=='admin'"/>
        <ManagerHome v-if="userRole=='manager'"/>
        <UserHome v-if="userRole=='user'"/>

        <div class="image-container">
            <img src="/static/sale3.png" alt="Your Image">
            <img src="/static/sale1.png" alt="Your Image">
            <img src="/static/sale2.png" alt="Your Image">
        </div>

        <br>
        <div class="row">
            <div class="col-4">
                <!-- Search Form for Products -->
                <div class="input-group mb-3">
                    <input type="text" class="form-control" placeholder="Search for Products" v-model="productQuery">
                    <div class="input-group-append">
                        <button class="btn btn-outline-primary" type="button" v-on:click="search('product')">Search</button>
                    </div>
                </div>
            </div>

            <div class="col-4">
                <!-- Search Form for Categories -->
                <div class="input-group mb-3">
                    <input type="text" class="form-control" placeholder="Search for Categories" v-model="categoryQuery">
                    <div class="input-group-append">
                        <button class="btn btn-outline-primary" type="button" v-on:click="search('category')">Search</button>
                    </div>
                </div>
            </div>
        </div>


        <div v-for="category in filteredCategories" :key='category.cat_id' style="background-color: #f8f9fa;">
        <Category :category="category" v-if="userRole === 'user' || userRole === 'manager' || userRole === 'admin'">
                <template v-slot:products>
                    <Product v-for="product in filteredProducts.filter(product => product.cat_id === category.cat_id)" :key='product.pro_id' :product="product" />
                </template>
                <template v-slot:button>
                <div style="display: flex; align-items: center; margin-top: 20px;">
                    <button class="btn btn-success" style="margin-right: 10px;" v-if="category.is_approved && (userRole === 'manager' || userRole === 'admin')" @click="goToCreateProduct(category.cat_id)">Create Product in {{ category.cat_name }}</button>
                    <button class="btn btn-warning" style="margin-right: 10px;" v-if="userRole === 'admin' || userRole === 'manager'" @click="openEditModal(category)">Edit</button>
                    <button class="btn btn-danger" v-if="userRole === 'admin' || userRole === 'manager'" @click="openDeleteModal(category)">Delete</button>
                </div>
                </template>
            </Category>
        </div>
        <div v-if="categoryToEdit" class="modal">
            <h2>Edit Category: </h2>
            <form @submit.prevent="editCategory">
                <label for="cat_name">Category Name:</label>
                <input id="cat_name" v-model="categoryToEdit.cat_name" required>
                <label for="description">Description:</label>
                <input id="description" v-model="categoryToEdit.description" required>
                <label for="is_approved">Is Approved:</label>
                <input type="checkbox" id="is_approved" v-model="categoryToEdit.is_approved" v-on:click="categoryToEdit.is_approved = !categoryToEdit.is_approved">
                <button class="btn btn-info" type="submit">Save</button>
            </form>
            <button class="btn btn-secondary" @click="categoryToEdit = null">Close</button>
        </div>
        <div v-if="categoryToDelete" class="modal">
            <h2>Delete Category</h2>
            <p>Are you sure you want to delete this category?</p>
            <button class="btn btn-danger" @click="deleteCategory(categoryToDelete.cat_id)">Yes</button>
            <button class="btn btn-secondary" @click="categoryToDelete = null">No</button>
        </div>
    </div>`,
    
    data(){
        return {
            userRole: localStorage.getItem('role'),
            authToken: localStorage.getItem('auth-token'),
            categories: [], 
            products: [],
            categoryToEdit: null, 
            categoryToDelete: null, 
            editRequests: [],
            deleteRequests: [],
            productQuery: '',
            categoryQuery: '',
        };
    },

    computed: {
        filteredProducts() {
            if (!this.productQuery) {
                return this.products;
            }
            return this.products.filter(product => product.pro_name && product.pro_name.toLowerCase().includes(this.productQuery.toLowerCase()));
        },
        filteredCategories() {
            if (this.productQuery) {
                return this.categories.filter(category => 
                    this.products.some(product => 
                        product.cat_id === category.cat_id && 
                        product.pro_name && 
                        product.pro_name.toLowerCase().includes(this.productQuery.toLowerCase())
                    )
                );
            }
            if (!this.categoryQuery) {
                return this.categories;
            }
            return this.categories.filter(category => category.cat_name && category.cat_name.toLowerCase().includes(this.categoryQuery.toLowerCase()));
        },
    },

    methods: {
        goToCreateProduct(cat_id) {
            this.$router.push({ name: 'ProductForm', params: { cat_id: cat_id } });
        },
        openDeleteModal(category) {
            this.categoryToDelete = category;
        },
        async deleteCategory(cat_id) {
            try {
                const response = await fetch(`/api/category/${cat_id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authentication-Token': this.authToken,
                    },
                });
        
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}, status text: ${response.statusText}`);
                }
        
                const data = await response.json();
        
                this.categories = this.categories.filter(category => category.cat_id !== cat_id);
                this.categoryToDelete = null;
            } catch (error) {
                console.error('An error occurred while deleting the category:', error);
            }
        },
        openEditModal(category) {
            this.categoryToEdit = category;
        },
        async editCategory() {
            const response = await fetch(`/api/category/${this.categoryToEdit.cat_id}`, {
                method: 'PUT',
                headers: {
                    'Authentication-Token': this.authToken,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(this.categoryToEdit),
            });
            if (response.ok) {
                this.categoryToEdit = null;
            }
        },

        createEditRequest(categoryId, newData) {
            axios.post('/edit_request', {
                cat_id: categoryId,
                new_data: newData
            })
            .then(response => {
                console.log(response.data.message);
            })
            .catch(error => {
                console.error(error);
            });
        },
        confirmEditRequest(requestId) {
            axios.put(`/edit_request/${requestId}`)
            .then(response => {
                console.log(response.data.message);
            })
            .catch(error => {
                console.error(error);
            });
        },
        createDeleteRequest(categoryId) {
            axios.post('/delete_request', {
                cat_id: categoryId
            })
            .then(response => {
                console.log(response.data.message);
            })
            .catch(error => {
                console.error(error);
            });
        },
        confirmDeleteRequest(requestId) {
            axios.put(`/delete_request/${requestId}`)
            .then(response => {
                console.log(response.data.message);
            })
            .catch(error => {
                console.error(error);
            });
        },
    },

    watch: {
        productQuery(newVal) {
            console.log('productQuery', newVal);
        },
        categoryQuery(newVal) {
            console.log('categoryQuery', newVal);
        },
    },


    components:{
        UserHome,
        ManagerHome,
        AdminHome,
        Category,
        Product,
    },
    async mounted() {
        const resCategories = await fetch('/api/category', {
            headers: {
                'Authentication-Token': this.authToken,
            },
        });
        this.categories = await resCategories.json();

        const resProducts = await fetch('/api/product', {
            headers: {
                'Authentication-Token': this.authToken,
            },
        });
        const dataProducts = await resProducts.json();
        if (resProducts.ok) {
            this.products = dataProducts;
        } else {
            alert(dataProducts.message);
        }
        
    },
    
    
}

var style = document.createElement('style');
style.innerHTML = `
.modal {
    position: fixed;
    z-index: 1;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    overflow: auto;
    background-color: rgba(0,0,0,0.4);
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-content {
    background-color: #fefefe;
    padding: 20px;
    border-radius: 5px;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
}

.modal h2 {
    margin-top: 0;
}

.modal form {
    margin-bottom: 20px;
}

.modal label {
    display: block;
    margin-bottom: 5px;
}

.modal input {
    width: 100%;
    padding: 5px;
    margin-bottom: 10px;
    border: 1px solid #ccc;
    border-radius: 3px;
}

.modal button {
    padding: 10px 20px;
    margin-right: 10px;
    border: none;
    border-radius: 3px;
    cursor: pointer;
}

.modal button.btn-info {
    background-color: #4CAF50;
    color: white;
}

.modal button.btn-secondary {
    background-color: #ccc;
    color: white;
}

.modal button.btn-danger {
    background-color: #f44336;
    color: white;
}
.image-container {
    display: flex;
    justify-content: space-around; /* Adjust alignment as needed */
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); /* Apply shadow effect */
}

.image-container img {
    max-width: 15%; /* Ensure images don't exceed container width */
    height: auto; /* Maintain aspect ratio */
}
`;

// Append the style element to the document head
document.head.appendChild(style);