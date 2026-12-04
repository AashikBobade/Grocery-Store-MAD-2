export default {
    template: `
        <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
            <div style="display: flex; flex-direction: column; align-items: center;">
                <input type="text" placeholder="User Name" v-model="cred.username" style="margin-bottom: 10px; padding: 5px;">
                <input type="text" placeholder="Email" v-model="cred.email" style="margin-bottom: 10px; padding: 5px;">
                <input type="password" placeholder="Password" v-model="cred.password" style="margin-bottom: 10px; padding: 5px;">
                <div style="display: flex; flex-direction: row; align-items: center; margin-bottom: 10px;">
                    <label style="margin-right: 10px;">
                        <input type="radio" v-model="cred.role" value="user"> User
                    </label>
                    <label>
                        <input type="radio" v-model="cred.role" value="manager"> Manager
                    </label>
                </div>
                <button class="btn btn-primary" @click="registerUser" style="padding: 10px 20px; background-color: #007bff; color: #fff; border: none; border-radius: 5px; cursor: pointer;">Register</button>
            </div>
        </div>
    `,

    data(){
        return{
            cred:{
                username: null,
                email: null,
                password: null,
                role: null,
            },
            error:null,
        }
    },
    methods: {
        async registerUser(){
            const res = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(this.cred),
            })

            const data = await res.json()
            console.log(data);
            if(res.ok){
                localStorage.setItem('auth-token',data.token)
                localStorage.setItem('role', data.role)
                this.$router.push({ path: '/' })
            } else {
                this.error = data.message
            }
        },
    },
}