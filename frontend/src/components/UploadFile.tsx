const UploadFile = () => {
  const uploadFile = async (file: any) => {
    const formData = new FormData();
    console.log("we got the file: ", file);
    formData.append("file", file);
    const url = "http://localhost:5173/api/resize-to-a4";
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    })
    const fileName = response.headers.get("Content-Disposition")?.split("=")[1].replace(/"/g, '');
    console.log("filename: ", fileName);
    const blob = await response.blob();
    console.log(blob);
    const downloadUrl = URL.createObjectURL(blob);
    console.log("download url: ", downloadUrl);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = fileName!;
    a.click();
    a.remove();

  }

  return (
    <div className="flex items-center justify-center w-1/2 mt-24">
      <label
        htmlFor="dropzone-file"
        className="
      flex flex-col items-center justify-center w-full h-64
      rounded-xl cursor-pointer border border-dashed

      /* Glass */
      backdrop-blur-md
      bg-white/60 dark:bg-neutral-900/40

      border-neutral-300/60 dark:border-neutral-700/60
      ring-1 ring-black/5 dark:ring-white/10

      /* Hover */
      hover:bg-white/80 dark:hover:bg-neutral-900/60
      transition
    "
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center" onDrag={(e) => e.preventDefault()} onDragOver={(e) => { e.preventDefault() }} onDrop={(e) => {
          e.preventDefault();
          uploadFile([...e.dataTransfer.files][0])
        }}>
          <svg
            className="w-8 h-8 mb-4 text-neutral-600 dark:text-neutral-300"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 17h3a3 3 0 0 0 0-6h-.025a5.56 5.56 0 0 0 .025-.5A5.5 5.5 0 0 0 7.207 9.021C7.137 9.017 7.071 9 7 9a4 4 0 1 0 0 8h2.167M12 19v-9m0 0-2 2m2-2 2 2"
            />
          </svg>

          <p className="mb-2 text-sm text-neutral-700 dark:text-neutral-200">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>

          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            PDF
          </p>
        </div>

        <input id="dropzone-file" name="pdfFile" type="file" className="hidden" onChange={(e) => { uploadFile(e.target.files?.[0]) }} multiple />
      </label>
    </div>
  )
}

export default UploadFile
