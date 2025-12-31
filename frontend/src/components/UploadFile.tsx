import Uppy from '@uppy/core';
import DragDrop from '@uppy/drag-drop';
import '@uppy/core/css/style.min.css';
import '@uppy/drag-drop/css/style.min.css';

const UploadFile = () => {
  const uppy = new Uppy();
  uppy.use(DragDrop, { target: "#drag-drop" });

  return (
    <div>
    </div>
  )
}

export default UploadFile
