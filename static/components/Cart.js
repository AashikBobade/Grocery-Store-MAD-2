export default {
    template: `
    <div class="container">
        <h2>Your Cart</h2>
        <div v-if="!isLoading">
            <table class="table">
            <thead>
                <tr>
                <th>Product Name</th>
                <th>Price/Unit</th>
                <th>Quantity</th>
                <th>Total Price</th>
                <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="item in cartItems" :key="item.cart_id">
                <td>{{ item.product.pro_name }}</td>
                <td>{{ item.product.rate }}{{ item.product.unit }}</td>
                <td>{{ item.quantity }}</td>
                <td>{{ item.total_price }}</td>
                <td>
                    <button @click="removeFromCart(item.cart_id)" class="btn btn-danger">Remove</button>
                </td>
                </tr>
            </tbody>
            <tfoot>
                <tr>
                <td colspan="3">Total:</td>
                <td>
                    ₹{{ total }}
                </td>
                </tr>
            </tfoot>
            </table>
        </div>
        <div v-else>
            Loading...
        </div>
        <button @click="checkout" class="btn btn-primary">Checkout</button>
    </div>`,

    data() {
        return {
            cartItems: [],
            isLoading: true,  // Add a loading state
            authToken: localStorage.getItem('auth-token'),
        };
    },
    computed: {
        total() {
        return this.cartItems.reduce((total, item) => total + item.total_price, 0);
        },
    },
    methods: {
        async removeFromCart(cart_id) {
            try {
                const response = await fetch(`/api/cart_items/${cart_id}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authentication-Token': this.authToken,
                    },
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                // Remove the cart item from the cartItems array
                this.cartItems = this.cartItems.filter(item => item.cart_id !== cart_id);
            } catch (error) {
                console.error('Failed to remove cart item:', error);
            }
        },
        async checkout() {
            try {
                const response = await fetch('/api/checkout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authentication-Token': this.authToken,
                    },
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                // Navigate to the Checkout component
                this.$router.push('/checkout');
            } catch (error) {
                console.error('Failed to checkout:', error);
            }
        },
    },
    async created() {
        try {
            const response = await fetch('/api/cart_items', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authentication-Token': this.authToken,
                },
            });
    
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
    
            this.cartItems = await response.json();
            this.isLoading = false;  
        } catch (error) {
            console.error('Failed to fetch cart items:', error);
        }
    }
}