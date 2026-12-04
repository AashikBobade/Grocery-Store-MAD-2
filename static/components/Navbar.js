export default {
    template:`

    <nav class="navbar navbar-expand-lg bg-body-tertiary">
      <div class="container-fluid">
        <router-link class="navbar-brand" to="/">Grocery Store</router-link>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul class="navbar-nav">
            <li class="nav-item">
              <router-link class="nav-link active" aria-current="page" to="/">Home</router-link>
            </li>
            <li class="nav-item" v-if="role=='admin'">
              <router-link class="nav-link" to="/users">Users</router-link>
            </li>
            <li class="nav-item" v-if="(role=='manager' || role === 'admin')">
              <router-link class="nav-link" to="/create-category">Create Category</router-link>
            </li>
            <li class="nav-item" v-if="role=='user'">
              <router-link class="nav-link" to="/cart">
              <img src="/static/cart.png" alt="cart" width="45" height="36">
              </router-link>
            </li>
            <li class="nav-item" v-if="is_login">
              <button class="nav-link" @click='logout' >logout</button>
            </li>
            <li class="nav-item" v-if="!is_login">
              <router-link class="nav-link" to="/login">login</router-link>
            </li>
            <li class="nav-item" v-if="!is_login">
              <router-link class="nav-link" to="/register">register</router-link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
    
    `,

    mounted() {
        let style = document.createElement('style');
        style.innerHTML = `
        .navbar.navbar-expand-lg {
          background-color: rgb(92, 144, 252) !important;
        }
        `;
        document.head.appendChild(style);
    },

    data(){
        return{
            role: localStorage.getItem('role'),
            is_approved: localStorage.getItem('is_approved'),
            is_login: localStorage.getItem('auth-token'),
        }
    },
    methods:{
        logout(){
            localStorage.removeItem('auth-token')
            localStorage.removeItem('role')
            this.$router.push('/login')
        },
    },
}