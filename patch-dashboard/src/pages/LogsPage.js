import { useEffect, useState } from "react";
import Layout from "../components/Layout";

function LogsPage() {

    const [logs, setLogs] = useState([]);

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

        loadLogs();

    }, []);

    return (

<Layout>

<div className="flex-1 p-8 bg-gray-100 min-h-screen">

    {/* Header */}
    <div className="mb-8">

        <h1 className="text-4xl font-bold text-gray-800">
            Patch Logs
        </h1>

        <p className="text-gray-500 mt-2">
            Monitor all patch deployment activities
        </p>

    </div>

    {/* Stats Card */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        <div className="bg-white rounded-2xl shadow-md p-6">

            <h2 className="text-gray-500">
                Total Deployments
            </h2>

            <p className="text-4xl font-bold mt-3">
                {logs.length}
            </p>

        </div>

        <div className="bg-white rounded-2xl shadow-md p-6">

            <h2 className="text-gray-500">
                Successful
            </h2>

            <p className="text-4xl font-bold mt-3 text-green-500">

                {
                    logs.filter(
                        log =>
                        log.deploymentStatus === "PATCH SENT"
                    ).length
                }

            </p>

        </div>

        <div className="bg-white rounded-2xl shadow-md p-6">

            <h2 className="text-gray-500">
                Failed
            </h2>

            <p className="text-4xl font-bold mt-3 text-red-500">

                {
                    logs.filter(
                        log =>
                        log.deploymentStatus === "FAILED"
                    ).length
                }

            </p>

        </div>

    </div>

    {/* Logs Table */}
    <div className="bg-white rounded-2xl shadow-lg p-6">

        <div className="flex justify-between items-center mb-6">

            <div>

                <h2 className="text-2xl font-bold text-gray-800">
                    Deployment History
                </h2>

                <p className="text-gray-500 text-sm mt-1">
                    Recent patch deployment records
                </p>

            </div>

            <div className="bg-blue-100 text-blue-600 px-4 py-2 rounded-xl text-sm font-semibold">

                {logs.length} Records

            </div>

        </div>

        <div className="overflow-x-auto">

            <table className="w-full border-collapse rounded-xl overflow-hidden">

                <thead>

                    <tr className="bg-gray-50 border-b text-gray-500 text-sm">

                        <th className="p-4 text-left">
                            Client
                        </th>

                        <th className="p-4 text-left">
                            Patch Version
                        </th>

                        <th className="p-4 text-left">
                            Status
                        </th>

                        <th className="p-4 text-left">
                            Time
                        </th>

                    </tr>

                </thead>

                <tbody>

                    {logs.map((log, index) => (

                        <tr
                            key={index}
                            className="border-b hover:bg-gray-50 transition duration-200"
                        >

                            <td className="p-4 font-semibold text-gray-800">

                                {log.clientName}

                            </td>

                            <td className="p-4 text-gray-700">

                                {log.patchVersion}

                            </td>

                            <td className="p-4">

                                <span
                                    className={`px-4 py-1 rounded-full text-sm font-medium ${
                                        log.deploymentStatus === "PATCH SENT"
                                        ? "bg-green-100 text-green-600"
                                        : "bg-red-100 text-red-600"
                                    }`}
                                >

                                    {log.deploymentStatus}

                                </span>

                            </td>

                            <td className="p-4 text-gray-600">

                                {log.deploymentTime}

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>

    </div>

</div>

</Layout>

);
}

export default LogsPage;