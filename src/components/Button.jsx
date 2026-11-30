const Button = ({ text, onClick, type = "primary" }) => {
  const styles = {
    primary: {
      backgroundColor: "#183f39",
      color: "#ffffff",
      border: "1.5px solid #183f39",
      boxShadow: "0 4px 12px rgba(24, 63, 57, 0.14)",
    },

    secondary: {
      backgroundColor: "#ffffff",
      color: "#183f39",
      border: "1.5px solid #183f39",
      boxShadow: "none",
    },
  };

  const activeStyle = styles[type] || styles.primary;

  return (
    <button
      onClick={onClick}
      style={{
        padding: "13px 26px",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: "600",
        fontSize: "15px",
        letterSpacing: "0.01em",
        transition: "all 0.2s ease",
        width: "100%",
        maxWidth: "220px",
        ...activeStyle,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-1px)";
        if (type === "primary") {
          e.currentTarget.style.backgroundColor = "#24574f";
        } else {
          e.currentTarget.style.backgroundColor = "#f3f6f4";
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.backgroundColor = activeStyle.backgroundColor;
      }}
    >
      {text}
    </button>
  );
};

export default Button;