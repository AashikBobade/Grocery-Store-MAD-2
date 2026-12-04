import Home from './components/Home.js'
import Login from './components/Login.js'
import Users from './components/Users.js'
import categoryform from './components/categoryform.js'
import ProductForm from './components/ProductForm.js'
import Register from './components/Register.js'
import Cart from './components/Cart.js'
import Checkout from './components/Checkout.js'


const routes=[
    { path:'/', component: Home, name: 'Home' },
    { path:'/login', component: Login, name: 'Login' },
    { path:'/users', component: Users },
    { 
        path:'/create-category',
        component:categoryform, 
        name: 'categoryform',
        beforeEnter: (to, from, next) => {
          const userRole = localStorage.getItem('role');
          if (userRole === 'admin' || userRole === 'manager') {
            next();
          } else {
            next(false);
          }
        },
      },
    { 
        path:'/create-product',
        component:ProductForm, 
        name: 'ProductForm',
        beforeEnter: (to, from, next) => {
          const userRole = localStorage.getItem('role');
          if (userRole === 'admin' || userRole === 'manager') {
            next();
          } else {
            next(false);
          }
        },
      },
    { path:'/register',component:Register, name: 'Register' },
    { path:'/cart',component:Cart, name: 'Cart' },
    { path:'/checkout',component:Checkout, name: 'Checkout' },
]

export default new VueRouter({
    routes,
})

