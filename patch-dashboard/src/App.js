import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { useEffect, useState } from "react";
import Layout from "./components/Layout";

function App(){
  const [clients, setClients] = useState([]);
  const [patches, setPatches] = useState([]);
  const [version, setVersion] = useState("");
  const [logs, setLogs] = useState([]);
  const loadClients = async () => {
  const response = await fetch("http://localhost:8080/clients");
  const data = await response.json();
  setClients(data);
  };

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [clients, setClients] = useState([]);
  const [patches, setPatches] = useState([]);
  const [version, setVersion] = useState("");
  const [logs, setLogs] = useState([]);

  // ADD THIS — used by every fetch call
  const authFetch = (url, options = {}) => {
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        "Authorization": `Bearer ${token}`
      }
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  // Now replace your existing fetch() calls with authFetch()
  const loadClients = async () => {
    const response = await authFetch("http://localhost:8080/clients");
    if (response.status === 401) { logout(); return; }
    const data = await response.json();
    setClients(data);
  };

  const loadPatches = async () => {
    const response = await authFetch("http://localhost:8080/patches");
    if (response.status === 401) { logout(); return; }
    const data = await response.json();
    setPatches(data);
  };

  const loadLogs = async () => {
    const response = await authFetch("http://localhost:8080/logs");
    if (response.status === 401) { logout(); return; }
    const data = await response.json();
    setLogs(data);
  };

  const updateAll = async () => {
    if (version.trim() === "") { alert("Please select a version"); return; }
    await authFetch(`http://localhost:8080/update/all/${version}`);
    alert("Deploy instruction sent");
  };

  const updatePC = async () => {
    if (version.trim() === "") { alert("Please select a version"); return; }
    await authFetch(`http://localhost:8080/update/pc/${version}`);
    alert("Deploy instruction sent to PCs");
  };

  const removeClient = async (clientName) => {
    if (!window.confirm(`Remove ${clientName} permanently?`)) return;
    await authFetch(`http://localhost:8080/clients/${clientName}`, {
      method: "DELETE"
    });
    loadClients();
  };

  const disconnectClient = async (clientName) => {
    await authFetch(`http://localhost:8080/clients/${clientName}/disconnect`, {
      method: "POST"
    });
    loadClients();
  };

  const blockClient = async (clientName) => {
    if (!window.confirm(`Block ${clientName}?`)) return;
    await authFetch(`http://localhost:8080/clients/${clientName}/block`, {
      method: "POST"
    });
    loadClients();
  };

  // Show login page if no token
  if (!token) {
    return <Login onLogin={(t) => setToken(t)} />;
  }

  // ... rest of your return JSX
}
  const loadPatches = async () => {

  const response =
    await fetch(
      "http://localhost:8080/patches"
    );

  const data =
    await response.json();

  setPatches(data);
  };
// Add these functions inside App()

const removeClient = async (clientName) => {
    if (!window.confirm(`Remove ${clientName} permanently?`)) return;
    await authFetch(`http://localhost:8080/clients/${clientName}`, {
        method: "DELETE"
    });
    loadClients();
};

const disconnectClient = async (clientName) => {
    await authFetch(`http://localhost:8080/clients/${clientName}/disconnect`, {
        method: "POST"
    });
    loadClients();
};

const blockClient = async (clientName) => {
    if (!window.confirm(`Block ${clientName}? They won't be able to reconnect.`)) return;
    await authFetch(`http://localhost:8080/clients/${clientName}/block`, {
        method: "POST"
    });
    loadClients();
};
const loadLogs = async () => {

  const response =
    await fetch(
      "http://localhost:8080/logs"
    );

  const data =
    await response.json();

  setLogs(data);
};
  useEffect(() => {

    loadClients();
loadPatches();
loadLogs();
    
    const socket =
  new SockJS(
    "http://localhost:8080/ws"
  );

  const stompClient =
  new Client({

    webSocketFactory: () =>
      socket,

    reconnectDelay: 5000,

    onConnect: () => {

      console.log(
        "WebSocket Connected"
      );

      stompClient.subscribe(
        "/topic/clients",
        (message) => {

          const updatedClients =
            JSON.parse(
              message.body
            );

          setClients(
            updatedClients
          );
        }
      );
    }
  });

stompClient.activate();
return () => {
  stompClient.deactivate();
};
  }, []);

  const updateAll = async () => {

  if(version.trim() === ""){

    alert("Please enter version");

    return;
  }

  await fetch(
    `http://localhost:8080/update/all/${version}`
  );

  alert("Patch Sent");
};

  const updatePC = async () => {

  if(version.trim() === ""){

    alert("Please enter version");

    return;
  }

  await fetch(
    `http://localhost:8080/update/pc/${version}`
  );

  alert("Patch Sent To PCs");
};

  return (

<Layout>

<div className="flex-1 p-8 bg-[#f4f7f9] min-h-screen">

  {/* Header */}
  <div className="flex justify-between items-center mb-8">

    <div>

      <h1 className="text-4xl font-bold text-[#0E5A8A]">
        Patch Management System
      </h1>

      <p className="text-gray-600 mt-2">
         Endpoint Patch Deployment Dashboard
      </p>

    </div>

    
  </div>

  {/* Stats */}
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

    <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-[#78BE20]">

      <h2 className="text-gray-500">
        Connected Clients
      </h2>

      <p className="text-4xl font-bold mt-3 text-[#0E5A8A]">
        {clients.length}
      </p>

    </div>

    <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-[#0E5A8A]">

      <h2 className="text-gray-500">
        Available Patches
      </h2>

      <p className="text-4xl font-bold mt-3 text-[#0E5A8A]">
        {patches.length}
      </p>

    </div>

    <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-[#78BE20]">

      <h2 className="text-gray-500">
        Active Systems
      </h2>

      <p className="text-4xl font-bold mt-3 text-[#78BE20]">
        {clients.length}
      </p>

    </div>

  </div>

  {/* Patch Deployment */}
  <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">

    <h2 className="text-2xl font-bold mb-5 text-[#0E5A8A]">
      Deploy Patch
    </h2>

    <div className="flex flex-wrap gap-4">

      <select
        value={version}
        onChange={(e) => setVersion(e.target.value)}
        className="border border-gray-300 rounded-xl px-4 py-3 w-72 focus:outline-none focus:ring-2 focus:ring-[#78BE20]"
      >

        <option value="">
          Select Patch Version
        </option>

        {patches.map((patch, index) => (

          <option
            key={index}
            value={patch}
          >
            {patch}
          </option>

        ))}

      </select>

      <button
        onClick={updateAll}
        className="bg-[#78BE20] hover:bg-[#69a91b] text-white px-6 py-3 rounded-xl shadow-md transition"
      >
        Deploy To All
      </button>

      <button
        onClick={updatePC}
        className="bg-[#0E5A8A] hover:bg-[#0a466c] text-white px-6 py-3 rounded-xl shadow-md transition"
      >
        Deploy To PCs
      </button>

    </div>

  </div>

  {/* Main Grid */}
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

    {/* Client Table */}
    <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6">

      <div className="flex justify-between items-center mb-6">

        <div>

          <h2 className="text-2xl font-bold text-[#0E5A8A]">
            Connected Endpoints
          </h2>

          <p className="text-gray-500 text-sm mt-1">
            Live monitored devices
          </p>

        </div>

        <div className="bg-[#eaf7d7] text-[#78BE20] px-4 py-2 rounded-xl text-sm font-semibold">
          {clients.length} Online
        </div>

      </div>

      <div className="overflow-x-auto">

        <table className="w-full border-collapse">

          <thead>

            <tr className="border-b bg-[#f7fafc] text-gray-600 text-sm">

              <th className="p-4 text-left">
                Device
              </th>

              <th className="p-4 text-left">
                Type
              </th>

              <th className="p-4 text-left">
                Version
              </th>

              <th className="p-4 text-left">
                Status
              </th>

              <th className="p-4 text-left">
                Deployment
              </th>
<th className="p-4 text-left">Actions</th>
            </tr>

          </thead>

          <tbody>

            {clients.map((client, index) => (

              <tr
                key={index}
                className="border-b hover:bg-gray-50 transition"
              >

                <td className="p-4">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 bg-[#0E5A8A] text-white rounded-full flex items-center justify-center font-bold">
                      {client.name?.charAt(0) || "?"}
                    </div>

                    <div>

                      <p className="font-semibold text-gray-800">
                        {client.name || "Unknown"}
                      </p>

                      <p className="text-sm text-gray-500">
                        Enterprise Endpoint
                      </p>

                    </div>

                  </div>

                </td>

                <td className="p-4 text-gray-700">
                  {client.type || "Unknown"}
                </td>

                <td className="p-4 text-gray-700">
                  {client.version || "N/A"}
                </td>

                <td className="p-4">

                  <span
                    className={`px-4 py-1 rounded-full text-sm font-medium
                    ${
                      client.status === "CONNECTED"
                        ? "bg-green-100 text-green-700"
                        : client.status === "UPDATED"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {client.status || "Offline"}
                  </span>

                </td>

                <td className="p-4">

                  <span
                    className={`px-3 py-1 rounded-full text-white text-sm font-semibold
                    ${
                      client.deploymentStatus === "Success"
                        ? "bg-green-600"
                        : client.deploymentStatus === "Failed"
                        ? "bg-red-600"
                        : client.deploymentStatus === "Installing"
                        ? "bg-amber-500"
                        : client.deploymentStatus === "Downloading"
                        ? "bg-blue-600"
                        : client.deploymentStatus === "Pending"
                        ? "bg-orange-500"
                        : "bg-gray-500"
                    }`}
                  >
                    {client.deploymentStatus || "Idle"}
                  </span>

                </td>
                    <td className="p-4">
    <div className="flex gap-2">

        <button
            onClick={() => disconnectClient(client.name)}
            className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded-lg"
        >
            Disconnect
        </button>

        <button
            onClick={() => blockClient(client.name)}
            className="px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white text-xs rounded-lg"
        >
            Block
        </button>

        <button
            onClick={() => removeClient(client.name)}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-lg"
        >
            Remove
        </button>

    </div>
</td>
              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

    {/* Activity */}
    <div className="bg-white rounded-2xl shadow-lg p-6">

      <h2 className="text-2xl font-bold text-[#0E5A8A] mb-6">
        Deployment Activity
      </h2>
<div className="space-y-5">

  {logs.length === 0 && (

    <p className="text-gray-500">
      No deployment activity yet
    </p>

  )}

  {logs.map((log, index) => (

    <div
      key={index}
      className={`border-l-4 pl-4
      ${
        log.deploymentStatus === "SUCCESS"
          ? "border-green-500"
          : log.deploymentStatus === "INSTRUCTION SENT"
          ? "border-blue-500"
          : "border-orange-500"
      }`}
    >

      <p className="font-semibold text-gray-800">

        {log.client?.name || "Unknown Client"}

      </p>

      <p className="text-sm text-gray-500">

        Patch Version:
        {" "}
        {log.patch?.version || "Unknown"}

      </p>

      <p className="text-sm text-gray-500">

        Status:
        {" "}
        {log.deploymentStatus}

      </p>

    </div>

  ))}

</div>
    </div>

  </div>

</div>

</Layout>

);
  
}

export default App;