from flask import Flask, render_template
from flask_socketio import SocketIO, send, emit
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'secret!'

socketio = SocketIO(app, async_mode='eventlet')

online_users = 0

@app.route('/')
def index():
    return render_template('index.html')

# Join Chat

@socketio.on('join')
def handle_join(data):

    global online_users

    online_users += 1

    join_message = {
        'username': 'System',
        'message': f"{data['username']} joined the chat 🚀",
        'image': None,
        'time': datetime.now().strftime("%H:%M")
    }

    emit('online_users', online_users, broadcast=True)

    send(join_message, broadcast=True)

# Disconnect

@socketio.on('disconnect')
def handle_disconnect():

    global online_users

    if online_users > 0:
        online_users -= 1

    emit('online_users', online_users, broadcast=True)

# Send Message

@socketio.on('message')
def handle_message(data):

    current_time = datetime.now().strftime("%H:%M")

    message_data = {
        'username': data['username'],
        'message': data.get('message'),
        'image': data.get('image'),
        'time': current_time
    }

    send(message_data, broadcast=True)

# Typing Indicator

@socketio.on('typing')
def typing(data):

    emit('typing', data, broadcast=True)

if __name__ == '__main__':
    socketio.run(app, debug=True, port=5003)
    