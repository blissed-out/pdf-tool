import UploadFile from "./components/UploadFile";

function App() {

  return (
    <div className="h-screen w-screen bg-white dark:bg-black flex flex-col place items-center">
      {/* <h1 */}
      {/*   className="text-2xl font-bold tracking-tight text-neutral-800 dark:text-neutral-200 drop-shadow-sm mt-6" */}
      {/* > */}
      {/*   File Upload */}
      {/* </h1> */}
      <UploadFile />
    </div>
  );
}

export default App
