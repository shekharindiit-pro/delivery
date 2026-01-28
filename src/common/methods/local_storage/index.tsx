import consoleService from "../consoleService";

async function SaveDataInLocalStorage({ data, storage_key_name }: { data: any; storage_key_name: string }) {
  localStorage.setItem(
    storage_key_name,
    JSON.stringify(data)
  );
}

async function GetDataFromLocalStorage(key: string) {
  try {
    const data = localStorage.getItem(key);

    if (!data) {
      return null;
    }

    const parsedData = JSON.parse(data);

    return parsedData;
  } catch (error) {
    consoleService(error);
    return null;
  }
}

async function RemoveDataFromLocalStorage(key: string) {
  localStorage.removeItem(key);
}

export {
  SaveDataInLocalStorage,
  GetDataFromLocalStorage,
  RemoveDataFromLocalStorage,
};