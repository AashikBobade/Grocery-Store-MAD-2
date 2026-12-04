import Product from './Product.js'

export default{
    components: {
        Product
    },
    template: `<div class="category-container" style="width: 80%; margin: auto; margin-bottom: 20px; margin-top: 20px;">
        <h4> {{category.cat_name}} </h4>
        <p> {{category.description}} </p>
        <div v-if="role=='admin' || role=='manager'"> <b>Creator:</b> {{category.creator}} </div>
        <br>
        <button class="btn btn-primary mt-2" @click='approveCategory' v-if="!category.is_approved && role=='admin' "> Approve {{ category.cat_name }} Category </button>
        <div class="product-container" style="display: flex; flex-wrap: nowrap; overflow-x: auto;">
            <slot name="products"></slot>
        </div>
        <slot name="button"></slot>
    </div>`,
    props:['category'],

    data(){
        return{
            role: localStorage.getItem('role'),
            authToken: localStorage.getItem('auth-token'),
        }
    },
    methods:{
        async approveCategory(){
            const res = await fetch(`/category/${this.category.cat_id}/approve`, {
                headers:{
                    'Authentication-Token': this.authToken,
                },
            })
            const data = await res.json()
            if(res.ok){
                alert(data.message)
            }
            else{
                alert(data.message)
            }
        },
    },
}