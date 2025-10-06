import React, { useContext, useState } from 'react';
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { db } from '../../firebase/firebase';
import { notification } from 'antd';
import { AuthContext } from '../../context/AuthContext';
import { ChatContext } from '../../context/ChatContext';
import SearchIcon from '../../img/search-icon.png';

const Search = () => {
  const [username, setUsername] = useState('');
  const [searchUsername, setSearchUsername] = useState(null);

  const { currentUser } = useContext(AuthContext);
  const { dispatch } = useContext(ChatContext);

  // for searching users from firebase store
  const searchUsers = async () => {
    // doing query here
    const queryResult = query(
      collection(db, "users"),
      where("displayName", "==", username)
    );

    // getting search results
    try{
      const querySnapshot = await getDocs(queryResult);
      querySnapshot.forEach((doc) => {
        setSearchUsername(doc?.data());
      });
    }
    catch(error) {
      const args = {
        message: 'Something went wrong',
        duration: 1,
      };
      console.log('Error while searching users', error);
      notification.error(args);
    }
  };

  // for calling searchUsers function when press enter
  const handleKeyDown = (e) => {
    e?.code === 'Enter' && searchUsers();
  };

  // for selecting searched user
  const handleSelectUser = async () => {
    // check whether the group collection ( chat in firestore ) exists or not, if not, create
    const combinedUserID = currentUser?.uid > searchUsername?.uid ? 
    currentUser?.uid + searchUsername?.uid : 
    searchUsername?.uid + currentUser?.uid;
    try {
      const response = await getDoc(doc(db, "chats", combinedUserID));
      if (!response?.exists()) {
        // create a chat in chats collections
        await setDoc(doc(db, "chats", combinedUserID), {messages: []});

        // create usersChat for searched user
        await updateDoc(doc(db, "usersChat", currentUser?.uid), {
          [combinedUserID+".userInfo"]: {
            uid: searchUsername?.uid,
            displayName: searchUsername?.displayName,
            photoURL: searchUsername?.photoURL,
          },
          [combinedUserID+".date"]: serverTimestamp(),
        });

        // create usersChat for current user also
        // create userChats
        await updateDoc(doc(db, "usersChat", searchUsername?.uid), {
          [combinedUserID+".userInfo"]: {
            uid: currentUser?.uid,
            displayName: currentUser?.displayName,
            photoURL: currentUser?.photoURL,
          },
          [combinedUserID+".date"]: serverTimestamp(),
        });
      }
    }
    catch(error) {
      console.log('Error while adding new chats', error);
    }
    setSearchUsername(null);
    setUsername('');
  };

  const handleSelectSearchedUser = (userInfo) => {
    dispatch({ type: "CHANGE_USER", payload: userInfo})
  };

  return (
    <div className="search-container">
      <div className="searchForm">
        <input type="text" placeholder="Find a user" value={username} onKeyDown={handleKeyDown} onChange={(e) => setUsername(e.target.value)} />
        <img src={SearchIcon} alt="search" onClick={searchUsers} />
      </div>

      {searchUsername && <div className="users-chat" onClick={() => { handleSelectUser(); handleSelectSearchedUser(searchUsername)}}>
        <img src={searchUsername?.photoURL} alt="profile" />
        
        <div className="users-chat-info">
          <span>{searchUsername?.displayName}</span>
        </div>
      </div>}

    </div>
  )
}

export default Search;
