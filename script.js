// Mini Blog — armazena posts em localStorage
const KEY = 'miniBlogPosts'
const postForm = document.getElementById('postForm')
const postsList = document.getElementById('postsList')
const clearBtn = document.getElementById('clearBtn')

function loadPosts(){
	try{
		return JSON.parse(localStorage.getItem(KEY))||[]
	}catch(e){
		return []
	}
}

function savePosts(posts){
	localStorage.setItem(KEY,JSON.stringify(posts))
}

function renderPosts(){
	const posts = loadPosts().slice().reverse()
	postsList.innerHTML = ''
	if(posts.length===0){
		postsList.innerHTML = '<p class="muted">Nenhum post publicado ainda.</p>'
		return
	}
	posts.forEach(post=>{
		const div = document.createElement('article')
		div.className = 'post-card'
		const imgHtml = post.image ? `<img class="post-image" src="${post.image}" alt="Imagem do post">` : ''
		const likes = post.likes||0
		const dislikes = post.dislikes||0
		div.innerHTML = `
			${imgHtml}
			<h3>${escapeHtml(post.title)}</h3>
			<p>${escapeHtml(post.content)}</p>
			<div class="post-meta">
				<small>${post.date}</small>
				<div class="post-actions">
					<button class="btn-like" data-id="${post.id}" data-action="like">❤️ <span class="count">${likes}</span></button>
					<button class="btn-like" data-id="${post.id}" data-action="dislike">👎 <span class="count">${dislikes}</span></button>
					<button class="action" data-id="${post.id}" data-action="delete">Apagar</button>
				</div>
			</div>
		`
		postsList.appendChild(div)
	})
}

function escapeHtml(s){
	return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;')
}

postForm.addEventListener('submit',async e=>{
	e.preventDefault()
	const title = document.getElementById('title').value.trim()
	const fileInput = document.getElementById('image')
	const content = document.getElementById('content').value.trim()
	if(!title||!content) return
	const imageFile = fileInput.files[0]
	const image = imageFile ? await readFileAsDataURL(imageFile) : ''
	const posts = loadPosts()
	posts.push({id:Date.now(),title,content,image,likes:0,dislikes:0,date:new Date().toLocaleString()})
	savePosts(posts)
	postForm.reset()
	renderPosts()
})

function readFileAsDataURL(file){
	return new Promise(resolve=>{
		const reader = new FileReader()
		reader.onload = ()=>resolve(reader.result)
		reader.onerror = ()=>resolve('')
		reader.readAsDataURL(file)
	})
}

clearBtn.addEventListener('click',()=>{
	postForm.reset()
})

postsList.addEventListener('click',e=>{
	const btn = e.target.closest('button')
	if(!btn) return
	const id = btn.dataset.id
	const action = btn.dataset.action
	let posts = loadPosts()
	if(action==='delete'){
		posts = posts.filter(p=>String(p.id)!==String(id))
		savePosts(posts)
		renderPosts()
		return
	}
	if(action==='like' || action==='dislike'){
		const idx = posts.findIndex(p=>String(p.id)===String(id))
		if(idx===-1) return
		if(action==='like') posts[idx].likes = (posts[idx].likes||0)+1
		if(action==='dislike') posts[idx].dislikes = (posts[idx].dislikes||0)+1
		savePosts(posts)
		renderPosts()
		return
	}
})

// Inicializa posts default se vazio (opcional)
if(loadPosts().length===0){
	const sample = [
		{id:Date.now()-2, title:'Bem-vindo ao Mini Blog', content:'Este é um post de exemplo. Crie seus próprios posts usando o formulário acima.', image:'',likes:0,dislikes:0, date:new Date().toLocaleString()},
	]
	savePosts(sample)
}

renderPosts()

async function loadWeather(){
	const weatherStatus = document.getElementById('weatherStatus')
	const weatherTemp = document.getElementById('weatherTemp')
	const weatherDetails = document.getElementById('weatherDetails')
	const latitude = -24.55
	const longitude = -54.05
	const endpoint = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius&windspeed_unit=kmh&timezone=America/Sao_Paulo`

	try{
		const res = await fetch(endpoint)
		if(!res.ok) throw new Error('Falha ao carregar clima')
		const data = await res.json()
		const current = data.current_weather
		if(!current) throw new Error('Sem dados de clima')
		const condition = getWeatherLabel(current.weathercode)
		weatherStatus.textContent = condition
		weatherTemp.textContent = `${Math.round(current.temperature)}°C`
		weatherDetails.innerHTML = `
			<span>Vento: ${Math.round(current.windspeed)} km/h</span>
			<span>Direção: ${current.winddirection}°</span>
		`
	}catch(err){
		weatherStatus.textContent = 'Não foi possível obter o clima agora.'
		weatherTemp.textContent = '--°C'
		weatherDetails.innerHTML = `<span>Tente recarregar a página.</span>`
	}
}

function getWeatherLabel(code){
	switch(code){
		case 0: return 'Céu limpo'
		case 1:
		case 2:
		case 3: return 'Parcialmente nublado'
		case 45:
		case 48: return 'Neblina'
		case 51:
		case 53:
		case 55: return 'Chuvisco'
		case 61:
		case 63:
		case 65: return 'Chuva'
		case 71:
		case 73:
		case 75: return 'Neve fraca'
		case 80:
		case 81:
		case 82: return 'Chuva forte'
		case 95:
		case 96:
		case 99: return 'Tempestade'
		default: return 'Clima instável'
	}
}

loadWeather()

function isValidUrl(u){
	if(!u) return false
	try{ return /^https?:\/\/.+/i.test(u) }catch(e){return false}
}
