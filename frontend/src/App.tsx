import UploadFile from "./components/UploadFile"

function App() {

  return (
    <div className="bg-white dark:bg-black h-screen w-screen flex flex-col">
      <h1 className="text-gray-900 dark:text-gray-600 text-3xl font-bold mt-6 m-auto">
        Upload File
      </h1>
      <UploadFile />
    </div>
  )
}

export default App
