import { doc, onSnapshot } from 'firebase/firestore';
import React, { useContext, useEffect, useState } from 'react'
import { ChatContext } from '../../context/ChatContext.js';
import { db } from '../../firebase/firebase.js';
import Message from './Message.jsx';

const Messages = () => {
  const [allMessages, setAllMessages] = useState([]);
  const { data } = useContext(ChatContext);

  useEffect(() => {
    const unSub = onSnapshot(doc(db, "chats", data?.chatId), (doc) => {
      doc.exists() && setAllMessages(doc?.data()?.messages);
    });

    return () => {
      unSub();
    };
    
  }, [data?.chatId]);

  return (
    <div className="all-messages-container"> 
      {
        allMessages?.map((message) => (
          <Message message={message} key={message?.id} />
        ))
      }
    </div>
  )
}

export default Messages;
