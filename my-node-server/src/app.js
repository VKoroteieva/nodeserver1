import http from 'node:http';

// Масив для зберігання задач у пам'яті
let tasks = [{ id: 1, title: 'Перша задача' }];

const server = http.createServer((req, res) => {
  const { method, url } = req;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  // 1. GET /tasks - Отримання списку задач
  if (method === 'GET' && url === '/tasks') {
    res.writeHead(200);
    return res.end(JSON.stringify(tasks));
  }

  // 2. POST /tasks - Додавання задачі
  if (method === 'POST' && url === '/tasks') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      const { title } = JSON.parse(body);
      const newTask = {
        id: tasks.length > 0 ? tasks[tasks.length - 1].id + 1 : 1,
        title,
      };
      tasks.push(newTask);
      res.writeHead(201);
      res.end(JSON.stringify(newTask));
    });
    return;
  }

  // Робота з конкретною задачею по ID (/tasks/:id)
  if (url.startsWith('/tasks/')) {
    const id = parseInt(url.split('/')[2]);
    const index = tasks.findIndex((t) => t.id === id);

    // 3. GET /tasks/:id - Перегляд задачі
    if (method === 'GET') {
      if (index !== -1) {
        res.writeHead(200);
        return res.end(JSON.stringify(tasks[index]));
      }
    }

    // 4. PATCH /tasks/:id - Оновлення задачі
    if (method === 'PATCH') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk.toString();
      });
      req.on('end', () => {
        if (index !== -1) {
          const { title } = JSON.parse(body);
          tasks[index].title = title;
          res.writeHead(200);
          res.end(JSON.stringify(tasks[index]));
        } else {
          res.writeHead(404);
          res.end(JSON.stringify({ message: 'Не знайдено' }));
        }
      });
      return;
    }

    // 5. DELETE /tasks/:id - Видалення задачі
    if (method === 'DELETE') {
      if (index !== -1) {
        tasks.splice(index, 1);
        res.writeHead(204);
        return res.end();
      }
    }

    // Якщо ID не знайдено
    if (index === -1) {
      res.writeHead(404);
      return res.end(JSON.stringify({ message: 'Задачу не знайдено' }));
    }
  }

  // Помилка 404 для інших маршрутів
  res.writeHead(404);
  res.end(JSON.stringify({ message: 'Маршрут не знайдено' }));
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Todo API працює на http://localhost:${PORT}`);
});
