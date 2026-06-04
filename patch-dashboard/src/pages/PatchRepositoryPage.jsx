import { useEffect, useState } from "react";
import Layout from "../components/Layout";

function PatchRepository(){

  const [patches, setPatches] =
    useState([]);

  const [file, setFile] =
    useState(null);

  const [version, setVersion] =
    useState("");

  const [notes, setNotes] =
    useState("");

  const loadRepository = async () => {

    const response =
      await fetch(
        "http://localhost:8080/patchRepository"
      );

    const data =
      await response.json();

    setPatches(data);
  };

  useEffect(() => {

    loadRepository();

  }, []);

  const uploadPatch = async () => {

  if(!file || !version || !notes){

    alert("Fill all fields");

    return;
  }

  const formData =
    new FormData();

  formData.append(
    "file",
    file
  );

  formData.append(
    "version",
    version
  );

  formData.append(
    "notes",
    notes
  );

  const response =
    await fetch(
      "http://localhost:8080/uploadPatch",
      {
        method: "POST",
        body: formData
      }
    );

  const message =
    await response.text();

  alert(message);

  loadRepository();
};

 return(
  <Layout>

<div className="min-h-screen bg-[#f4f7f9] p-8">

  {/* Header */}
  <div className="flex justify-between items-center mb-8">

    <div>

      <h1 className="text-4xl font-bold text-[#0E5A8A]">
        Patch Repository
      </h1>

      <p className="text-gray-600 mt-2">
        Manage enterprise patch files and deployments
      </p>

    </div>

  </div>

  {/* Upload Section */}
  <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border-t-4 border-[#78BE20]">

    <h2 className="text-2xl font-bold mb-6 text-[#0E5A8A]">
      Upload New Patch
    </h2>

    <div className="grid gap-5">

      <input
        type="text"
        name="version"
        id="version"
        placeholder="Patch Version"
        value={version}
        onChange={(e) =>
          setVersion(e.target.value)
        }
        className="border border-gray-300 p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#78BE20]"
      />

      <textarea
        name="notes"
        id="notes"
        placeholder="Release Notes"
        value={notes}
        onChange={(e) =>
          setNotes(e.target.value)
        }
        className="border border-gray-300 p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#78BE20]"
      />

      <input
        type="file"
        name="patchfile"
        id="patchfile"
        onChange={(e) =>
          setFile(e.target.files[0])
        }
        className="border border-gray-300 p-4 rounded-xl bg-white"
      />

      <button
        onClick={uploadPatch}
        className="bg-[#78BE20] hover:bg-[#69a91b] text-white py-4 rounded-xl font-semibold shadow-md transition duration-200"
      >
        Upload Patch
      </button>

    </div>

  </div>

  {/* Repository Table */}
  <div className="bg-white rounded-2xl shadow-lg p-6">

    <div className="flex justify-between items-center mb-6">

      <div>

        <h2 className="text-2xl font-bold text-[#0E5A8A]">
          Available Patches
        </h2>

        <p className="text-gray-500 text-sm mt-1">
          Stored deployment packages
        </p>

      </div>

      <div className="bg-[#eaf7d7] text-[#78BE20] px-4 py-2 rounded-xl text-sm font-semibold">
        {patches.length} Patches
      </div>

    </div>

    <div className="overflow-x-auto">

      <table className="w-full border-collapse overflow-hidden rounded-xl">

        <thead>

          <tr className="bg-[#f7fafc] border-b text-left text-gray-600 text-sm">

            <th className="p-4">
              Version
            </th>

            <th className="p-4">
              File Name
            </th>

            <th className="p-4">
              Release Notes
            </th>

            <th className="p-4">
              Upload Time
            </th>

          </tr>

        </thead>

        <tbody>

          {patches.map((patch, index) => (

            <tr
              key={index}
              className="border-b hover:bg-gray-50 transition duration-200"
            >

              <td className="p-4 font-semibold text-[#0E5A8A]">
                {patch.version}
              </td>

              <td className="p-4 text-gray-700">
                {patch.fileName}
              </td>

              <td className="p-4 text-gray-700">
                {patch.notes}
              </td>

              <td className="p-4 text-gray-500">
                {patch.uploadDate}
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

export default PatchRepository;