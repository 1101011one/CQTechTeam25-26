
const http = require('http');

let todos = [
    { id: 1, text: "Learn raw Node.js", completed: false },
    { id: 2, text: "Build a to-do app", completed: false }
];


const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204); 
        res.end();
        return;
    }
    
    // --- Routing ---
    // Manually handle different routes and methods
    
    // GET /todos - Get all to-do items
    if (req.url === '/todos' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(todos)); // Convert array to JSON string
    } 
    
    // POST /todos - Create a new to-do item
    else if (req.url === '/todos' && req.method === 'POST') {
        let body = '';
        
        // Request body comes in chunks, so we need to assemble it
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            const { text } = JSON.parse(body); // Parse the text from the JSON body
            const newTodo = {
                id: Date.now(),
                text: text,
                completed: false
            };
            todos.push(newTodo);
            
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(newTodo));
        });
    } 
    
    // DELETE /todos/:id - Delete a to-do item
    else if (req.url.match(/\/todos\/(\d+)/) && req.method === 'DELETE') {
        const id = parseInt(req.url.split('/')[2]); // Extract ID from URL
        todos = todos.filter(todo => todo.id !== id);
        
        res.writeHead(204); // No Content
        res.end();
    } 
    
    // Handle 404 Not Found for any other route
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Route not found' }));
    }
});

// 4. Start the server
const PORT = 3001;
server.listen(PORT, () => {
    console.log(`🚀 Raw Node.js server is running on http://localhost:${PORT}`);
});