export default{
    template:`<div> <h2> Welcome Manager </h2>
    
    <button class="btn btn-primary" @click="downloadCategory"> Download Categories </button>
    <span v-if="isWaiting"> Downloading... </span>
    <button class="btn btn-primary" @click="downloadProduct"> Download Products </button>
    <span v-if="isWaiting"> Downloading... </span>
    <br>
    <br>
    </div>`,
    data(){
        return{
            isWaiting: false,
        }
    },
    methods: {
        async downloadCategory() {
            this.isWaiting = true
            const res = await fetch('/download-csv-category')
            const data = await res.json()
            if (res.ok) {
                const taskId = data['task_id']
                const intvl = setInterval(async () => {
                    const csv_res = await fetch(`/get-csv/${taskId}`)
                    if (csv_res.ok) {
                        this.isWaiting = false
                        clearInterval(intvl)
                        window.location.href = `/get-csv/${taskId}`
                        }
                    }, 1000)
                }
            },
        async downloadProduct() {
            this.isWaiting = true
            const res = await fetch('/download-csv-product')
            const data = await res.json()
            if (res.ok) {
                const taskId = data['task_id']
                const intvl = setInterval(async () => {
                    const csv_res = await fetch(`/get-csv-pro/${taskId}`)
                    if (csv_res.ok) {
                        this.isWaiting = false
                        clearInterval(intvl)
                        window.location.href = `/get-csv-pro/${taskId}`
                        }
                    }, 1000)
                }
            },
        },
        
    }