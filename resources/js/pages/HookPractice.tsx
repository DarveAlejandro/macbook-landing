import { useState, useEffect} from 'react';

interface User{

    id:number,
    name: string,
    company: string,
}

export default function HookPractice(){

    const [ request, setRequest ] = useState('');
    const [ users, setUsers ] = useState<User []>([]);

    useEffect( () => {

        async function fetchUsers(){
            const response = await fetch('https://jsonplaceholder.typicode.com/users');

            const data: User [] = await response.json();
            setUsers(data);
        }

        fetchUsers();
    },[])

    const filteredUsers = users.filter( (user) => user.name.toLowerCase().includes(request.toLowerCase()))

    return(
        <div className="text-white">
            <label>Buscador de profesionistas del sector</label>
            <br></br>
            <input className="border border-white"
            onChange={ (e) => setRequest(e.target.value)}></input>

            {
            filteredUsers.map( (user) =>(
                <div key={user.id}>
                    <h2 className='text-white'>{user.name}</h2>
                </div>
            )) 
        }
        </div>


    )
}
