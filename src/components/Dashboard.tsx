import React, { useEffect, useState } from "react";

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

export function Dashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json() as any)
      .then((data) => {
        // Set the users
        setUsers(data.users);
        setLoading(false);
        console.log("loaded users:", data.users.length);
      });
  }, []);

  // Handle delete user
  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/users/${id}`, { method: "DELETE" });
      setUsers(users.filter((u) => u.id !== id));
    } catch (e) {
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Users</h1>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.name} ({user.email})
            <button onClick={() => handleDelete(user.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
