export default{
    template: `<div>
    <div class='d-flex justify-content-center' style="margin-top: 25vh">
        <div class="mb-3 p-5 bg-light">
            <input type="text" placeholder="Category name" v-model="category.cat_name" />
            <input type="text" placeholder="Description" v-model="category.description" />
            <button class="btn btn-success" @click="createCategory"> Create Category </button>
        </div>
    </div>
    </div>`,

    data() {
        return {
        category: {
            cat_name: null,
            description: null,
        },
        token: localStorage.getItem('auth-token'),
        }
    },

    methods: {
        async createCategory() {
        const res = await fetch('/api/category', {
            method: 'POST',
            headers: {
            'Authentication-Token': this.token,
            'Content-Type': 'application/json',
            },
            body: JSON.stringify(this.category),
        })

        const data = await res.json()
        if (res.ok) {
            alert(data.message)
        }
        // console.log(this.category)
        },
    },
}