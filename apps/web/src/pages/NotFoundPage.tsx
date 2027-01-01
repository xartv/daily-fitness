import { Link } from "react-router";

import style from "./NotFoundPage.module.css";

export const NotFoundPage = () => {
  return (
    <div className={style.root}>
      <div>Страница не найдена</div>
      <Link to={"/"}>На главную</Link>
    </div>
  );
};
