export default{
    template:`<div>
  
    <div v-if="error"> {{error}}</div>
    <table class="table">
      <thead>
        <tr>
          <th>Email</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in allUsers" >
          <td>{{user.email}}</td>
          <td>
            <button class="btn btn-primary" v-if="!user.active" @click="approve(user.user_id)">Approve</button>
          </td>
        </tr>
      </tbody>
    </table>

    </div>`,
    data(){
        return {
            allUsers: [],
            token: localStorage.getItem('auth-token'),
            error: null,
        }
    },
    methods:{
      /**
       * Approves a manager with the specified ID.
       */
      async approve(manager_id) {
        const res = await fetch(`/activate/manager/${manager_id}`, {
          headers: {
            'Authentication-Token': this.token,
          },
        })
        const data = await res.json()
        if (res.ok) {
          alert(data.message)
        }
      },
    },
    async mounted() {
        const res = await fetch('/users', {
          headers: {
            'Authentication-Token': this.token,
          },
        })
        const data = await res.json().catch((e) => {})
        if(res.ok) {
          // console.log(data)
          this.allUsers = data
        } else {
          this.error = res.status
        }
    },
}