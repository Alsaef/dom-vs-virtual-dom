function hideBox(){
  const box = document.getElementById('box');
  const button = document.getElementById('change');
  if (box.style.border === '2px solid red') {
    box.style.border = '2px solid green';
    button.style.background = 'red';
    button.style.color = 'white';
    button.innerText = 'Box Color Change red';
  } else {
    box.style.border = '2px solid red';
    button.style.background = 'green';
    button.style.color = 'white';
    button.innerText = 'Box Color Change Green';
  }
   
}

