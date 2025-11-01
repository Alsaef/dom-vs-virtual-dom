# DOM ও React Virtual DOM সম্পর্কিত ডকুমেন্ট

এই ডকুমেন্টে আমরা DOM, Virtual DOM, React কীভাবে কাজ করে, এবং Next.js-এ সার্ভার সাইড রেন্ডারিং (SSR) সম্পর্কে সহজভাবে আলোচনা করবো। উদাহরণ ও সাধারণ ভুলগুলোও দেওয়া আছে যাতে তুমি দ্রুত প্র্যাকটিসে ব্যবহার করতে পারো।

---

## 1. DOM কী?
- **DOM (Document Object Model)** হলো ব্রাউজারের HTML ডকুমেন্টের object-based প্রেজেন্টেশন।
- প্রতিটি HTML element — `document`, `body`, `div`, `h1` ইত্যাদি — JavaScript-এ object আকারে উপস্থিত থাকে।
- তুমি `document.getElementById()` বা `document.querySelector()` ব্যবহার করে DOM element নিয়ে তার `style`, `textContent`, `classList` ইত্যাদি পরিবর্তন করতে পারো।

**উদাহরণ:**
```html
<div id="box">Hello</div>
<button onclick="hideBox()">Hide</button>
<script>
function hideBox(){
  const box = document.getElementById('box');
  box.style.display = 'none';
}
</script>
```

---

## 2. React কীভাবে DOM-এর সাথে কাজ করে? — Virtual DOM
- React একটি **Virtual DOM** (JavaScript object representation of the DOM) ব্যবহার করে।
- Component-এর state/props পরিবর্তন হলে React প্রথমে Virtual DOM-এ নতুন tree বানায়, তারপর পুরনো Virtual DOM-এর সাথে তুলনা করে শুধুমাত্র যেই অংশ বদলেছে সেগুলোই বাস্তব (real) DOM-এ update করে।
- এই প্রক্রিয়াকে বলা হয় **reconciliation** — এটা কম DOM অপারেশন করে ফলে performance ভালো থাকে।

**কিভাবে কাজ করে (সারসংক্ষেপ):**
1. প্রথম রেন্ডারে React Virtual DOM তৈরি করে।
2. রেন্ডার হলে ব্রাউজারের বাস্তব DOM-এ convert করে।
3. পরে state পরিবর্তন হলে React নতুন Virtual DOM বানায়, আগেরটির সাথে diff করে, এবং শুধু পরিবর্তিত অংশ DOM-এ update করে।

**React component উদাহরণ:**
```jsx
import React, { useState } from 'react';

function Counter(){
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>Increment</button>
    </div>
  );
}
```

---

## 3. `document.visibilityState` এবং Browser API
- `document.visibilityState` একটি **read-only** property, যা বলে ট্যাবটি visible আছে নাকি background এ আছে (`"visible"` বা `"hidden"`)।
- এটা পরিবর্তন করা যায় না। যদি তুমি পেজের অ্যাকটিভ থাকা অনুযায়ী কাজ করতে চাও, তাহলে `visibilitychange` ইভেন্ট lister ব্যবহার করবে।

**উদাহরণ:**
```js
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    console.log('Tab hidden');
  } else {
    console.log('Tab visible');
  }
});
```

---

## 4. React-এ direct Browser API ব্যবহার: কখনই component body-এ নয়
- React component-এর body (rendering phase) এ সরাসরি browser-effect কল করলে (যেমন `window.alert()`), component প্রতিবার re-render হলে ঐ effect চালানো হবে — যা বেশিরভাগ ক্ষেত্রেই অচাহিত।
- `useEffect()` ব্যবহার করো side-effects (event listeners, timers, fetch calls, window operations ইত্যাদি) পরিচালনা করার জন্য।

**ভুল:**
```jsx
function App(){
  window.alert('Hi'); // BAD - re-render এ বারবার চলবে
  return <h1>Hello</h1>
}
```

**শুদ্ধ:**
```jsx
import { useEffect } from 'react';
function App(){
  useEffect(() => {
    window.alert('Welcome!');
  }, []); // [] => mount সময় একবার

  return <h1>Hello</h1>
}
```

---

## 5. Event listeners ও cleanup
- যদি তুমি `window.addEventListener` ব্যবহার করো `useEffect` এর ভিতরে, `cleanup` (return function) দিয়ে listener remove করো, নতুবা memory leak বা duplicate handlers দেখা দিতে পারে।

**উদাহরণ (resize):**
```jsx
import { useEffect, useState } from 'react';

function WindowSize(){
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return <div>Width: {width}</div>;
}
```

---

## 6. Next.js: Server-side rendering (SSR) ও hydration
- Next.js React-এর উপর তৈরি একটি framework। এটি **SSR (Server Side Rendering)**, **SSG (Static Site Generation)** ইত্যাদি দেয়।
- SSR এ সার্ভার প্রথমে HTML তৈরি করে পাঠায়। ব্রাউজারে যখন React bundle লোড হয়, তখন React সেই server-rendered HTML কে **hydrate** করে — অর্থাৎ সার্ভার-জেনারেটেড DOM কে React-এর control-এ নিয়ে আসে যাতে 이후 dynamic update করা যায়।
- Next.js-এ তুমি still `useEffect()` ব্যবহার করবে ক্লায়েন্ট-সাইড ফিচার (browser API) চালাতে, কারণ SSR সময়ে `window` বা `document` পাওয়া যায় না।

**নোট:** Server-side এ `window`/`document` নেই — তাই সব browser-only কোড `useEffect` বা conditional check (`if (typeof window !== 'undefined')`) এর ভেতর রাখবে।

---

## 7. সাধারণ সমস্যা (Common pitfalls)
- Component body-তে side-effects লেখা → বারবার চালানো।
- Event listener যোগ করে cleanup না করা → memory leak / duplicate calls।
- Server-side render phase এ `window` ব্যবহার করা → error (ReferenceError)।
- DOM-কে সরাসরি 많이 পরিবর্তন করলে React-এর virtual DOM advantage lose হতে পারে — চেষ্টা করো React state/props দিয়ে UI control করতে।

---

## 8. Quick Cheatsheet
- DOM element hide/show: `element.style.display = 'none'` / `'block'`।
- Check page visibility: `document.visibilityState` (read-only) + `visibilitychange` event।
- Run browser-only code safely: `useEffect(() => { /* browser code */ }, [])` বা `if (typeof window !== 'undefined')`।
- Add event listener in React: add in `useEffect`, remove in cleanup.

---

## 9. পরিচিতি (সংক্ষিপ্ত টপিকস তালিকা)
- DOM Basics
- Virtual DOM & Reconciliation
- React lifecycle (render vs effect)
- useEffect কবে এবং কেন
- Next.js SSR ও hydration
- Practical pitfalls ও best practices

---

## 10. References / Next steps
- React official docs - "Introducing JSX", "Rendering Elements", "Hooks API Reference (useEffect)" (https://reactjs.org)
- MDN Web Docs - DOM API, document.visibilityState



*এই ডকুমেন্টটি তোমার চাহিদা অনুযায়ী আরও বড় করা যাবে — তুমি কোন অংশে deep dive করতে চাও বললেই আমি দিয়ে দেব।*

