import { useEffect, useState } from "react";

function PatchRepository(){

  const [patches, setPatches] =
    useState([]);

  const [version, setVersion] =
    useState("");

  const [notes, setNotes] =
    useState("");

  const [file, setFile] =
    useState(null);

  const loadRepository =
    async () => {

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

  const uploadPatch =
    async () => {

      if(
        !file ||
        !version ||
        !notes
      ){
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

      await fetch(
        "http://localhost:8080/uploadPatch",
        {
          method: "POST",
          body: formData
        }
      );

      alert("Patch Uploaded");

      loadRepository();
  };

  const deletePatch =
    async (fileName) => {

      await fetch(
        `http://localhost:8080/deletePatch/${fileName}`,
        {
          method: "DELETE"
        }
      );

      alert("Patch Deleted");

      loadRepository();
  };

  return(

    <div className="p-8 bg-slate-100 min-h-screen">

      <h1 className="text-4xl font-bold mb-8">
        Patch Repository
      </h1>

      <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">

        <h2 className="text-2xl font-semibold mb-4">
          Upload Patch
        </h2>

        <input
          type="text"
          placeholder="Version"
          value={version}
          onChange={(e) =>
            setVersion(e.target.value)
          }
          className="border p-3 rounded-lg w-full mb-4"
        />

        <textarea
          placeholder="Release Notes"
          value={notes}
          onChange={(e) =>
            setNotes(e.target.value)
          }
          className="border p-3 rounded-lg w-full mb-4"
        />

        <input
          type="file"
          onChange={(e) =>
            setFile(e.target.files[0])
          }
          className="mb-4"
        />

        <button
          onClick={uploadPatch}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl"
        >
          Upload Patch
        </button>

      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

        <table className="w-full">

          <thead className="bg-slate-800 text-white">

            <tr>
              <th className="p-4 text-left">
                Version
              </th>

              <th className="p-4 text-left">
                File
              </th>

              <th className="p-4 text-left">
                Notes
              </th>

              <th className="p-4 text-left">
                Upload Time
              </th>

              <th className="p-4 text-left">
                Actions
              </th>
            </tr>

          </thead>

          <tbody>

            {patches.map(
              (patch, index) => (

              <tr
                key={index}
                className="border-b"
              >

                <td className="p-4">
                  {patch.version}
                </td>

                <td className="p-4">
                  {patch.fileName}
                </td>

                <td className="p-4">
                  {patch.notes}
                </td>

                <td className="p-4">
                  {patch.uploadDate}
                </td>

                <td className="p-4 flex gap-3">

                  <a
                    href={
                      `http://localhost:8080/downloadPatch/${patch.fileName}`
                    }
                    className="bg-green-600 text-white px-4 py-2 rounded-lg"
                  >
                    Download
                  </a>

                  <button
                    onClick={() =>
                      deletePatch(
                        patch.fileName
                      )
                    }
                    className="bg-red-600 text-white px-4 py-2 rounded-lg"
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default PatchRepository;