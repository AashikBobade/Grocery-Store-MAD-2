export default {
    template:`
        <div class="container">
            <h2>Order Placed Successfully</h2>
            <div class="order-summary">
                <h3>Items Purchased</h3>
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Product Name</th>
                            <th>Quantity</th>
                            <th>Total Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in purchasedItems" :key="item.product_name">
                            <td>{{ item.product_name }}</td>
                            <td>{{ item.quantity }}</td>
                            <td>₹{{ item.total_price }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <h4>Total Price: ₹{{ totalPrice }}</h4>
            <p class="center-message">Keep Visiting the Grocery Store</p>
        </div>`,

    data() {
        return {
            // cartItems: [],
            purchasedItems: [],
            totalQuantity: 0,
            totalPrice: 0.0,
            authToken: localStorage.getItem('auth-token'),
        };
    },

    async checkout() {
        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authentication-Token': this.authToken,
                },
                body: JSON.stringify({
                    cartItems: this.cartItems,  // Use the cart items from the prop
                }),
            });
    
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
    
            const data = await response.json();
            console.log(data);

            this.purchasedItems = data.purchased_items;
            this.totalQuantity = data.total_quantity;
            this.totalPrice = data.total_price;

        } catch (error) {
            console.error('Failed to checkout:', error);
        }
    },
    
    async created() {
        try {
            const response = await fetch('/api/checkout', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authentication-Token': this.authToken,
                },
            });
    
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
    
            const data = await response.json();
            // console.log(data);

            this.purchasedItems = data.purchased_items;
            this.totalQuantity = data.total_quantity;
            this.totalPrice = data.total_price;

            // this.purchasedItems = data.purchased_items;
            // this.$nextTick(() => {
            // console.log(this.purchasedItems);
            // });

        } catch (error) {
            console.error('Failed to fetch purchased items:', error);
        }
    },
}