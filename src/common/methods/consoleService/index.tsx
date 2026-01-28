export default (text: any, data?: any) => {
  const isData = data != undefined;

  if (process.env.NODE_ENV === 'development') {
    if (isData) {
      console.log(text, data);
    } else {
      console.log(text);
    }
  }
};