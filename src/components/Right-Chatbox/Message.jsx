import React, { useContext, useEffect, useRef } from 'react'
import { AuthContext } from '../../context/AuthContext';
import { ChatContext } from '../../context/ChatContext';

const Message = ({ message }) => {
  const { currentUser } = useContext(AuthContext);
  const { data } = useContext(ChatContext);

  const scrollRef = useRef();

  // for scrolling to bottom when new message arrives
  useEffect(() => {
    scrollRef?.current?.scrollIntoView({ behaviour: 'smooth' });
  }, [message]);

  return (
    <div ref={scrollRef} className={`single-message-container ${message?.senderId === currentUser?.uid && 'own-messages'}`}>
      <div className="single-message-info">
        <img src={message?.senderId === currentUser?.uid ? currentUser?.photoURL : data?.user?.photoURL} alt="pic" />
      </div>

      <div className="single-message-content">
        { message?.textMsg?.length > 0 && <p>{message?.textMsg}</p> }
        { message?.img && <img src={message?.img} alt="" /> }
      </div>
    </div>
  )
}

export default Message;
