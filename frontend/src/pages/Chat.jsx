import React, { useEffect, useRef, useState } from 'react';
import { socket } from '../services/socket.js';

export default function Chat() {
  const [room, setRoom] = useState('demo-room');
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    const s = socket();
    s.emit('join', { room });
    const handler = (msg) => setMessages(m => [...m, msg]);
    s.on('message', handler);
    return () => { s.off('message', handler); };
  }, [room]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = () => {
    const s = socket();
    s.emit('message', { room, message: text, from: 'web' });
    setText('');
  };

  return (
    <div>
      <h2>Real-time Chat</h2>
      <div className="row">
        <input value={room} onChange={e=>setRoom(e.target.value)} />
        <button onClick={()=>setMessages([])}>Join/Clear</button>
      </div>
      <div className="chatbox">
        {messages.map((m,i)=>(<div key={i} className="bubble"><b>{m.from}:</b> {m.message}</div>))}
        <div ref={bottomRef} />
      </div>
      <div className="row">
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="Type message" />
        <button onClick={send} disabled={!text}>Send</button>
      </div>
    </div>
  );
}
