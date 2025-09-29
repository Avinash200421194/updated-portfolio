
const visibilityState = {};
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      visibilityState[entry.target.id] = entry.isIntersecting;
      document.querySelectorAll("nav a").forEach((link) =>
        link.classList.toggle("active", visibilityState[link.dataset.nav])
      );
      if (entry.isIntersecting) entry.target.classList.add("visible");
    }),
  { threshold: 0.1 }
);

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[id]").forEach((section) => observer.observe(section));

  
  const visitorForm = document.getElementById("visitorForm");
  if (visitorForm) {
    visitorForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const submitButton = this.querySelector('button[type="submit"]');
      const originalText = submitButton.textContent;
      
     
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";

      try {
        const name = document.getElementById("name").value.trim();
        const company = document.getElementById("company Name").value.trim();

       
        if (!name || !company) {
          throw new Error("Please fill in both name and company fields");
        }

        if (name.length < 2) {
          throw new Error("Name must be at least 2 characters long");
        }

        if (company.length < 2) {
          throw new Error("Company name must be at least 2 characters long");
        }

        const response = await fetch("http://localhost:3000/api/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, company }),
        });

        const data = await response.json();

        if (response.ok) {
       
          alert(` Welcome ${name}! You may now view the portfolio.`);
          document.getElementById("login-form").style.display = "none";
          
        
          document.getElementById("profile").scrollIntoView({ 
            behavior: "smooth" 
          });
          
          console.log(" Visitor registered successfully:", data);
        } else {
          throw new Error(data.error || "Failed to submit visitor information");
        }
      } catch (error) {
        console.error(" Error submitting visitor info:", error);
        
       
        if (error.message.includes("fetch")) {
          alert(" Cannot connect to server. Please check if the server is running.");
        } else {
          alert(` ${error.message}`);
        }
      } finally {
       
        submitButton.disabled = false;
        submitButton.textContent = originalText;
      }
    });
  }

  
  const remarkForm = document.getElementById("remarkForm");
  if (remarkForm) {
    remarkForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const submitButton = this.querySelector('button[type="submit"]');
      const originalText = submitButton.textContent;
      const remarkTextarea = document.getElementById("remark");
      
    
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";

      try {
        const remark = remarkTextarea.value.trim();

        if (!remark) {
          throw new Error("Please enter a remark before submitting");
        }

        if (remark.length < 5) {
          throw new Error("Remark must be at least 5 characters long");
        }

        if (remark.length > 1000) {
          throw new Error("Remark must be less than 1000 characters");
        }

        const response = await fetch("http://localhost:3000/api/remark", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ remark }),
        });

        const data = await response.json();

        if (response.ok) {
          
          alert(" Thank you for your feedback!");
          remarkTextarea.value = "";
          console.log(" Remark submitted successfully:", data);
          
        
          const successMsg = document.createElement('div');
          successMsg.style.color = '#22c55e';
          successMsg.style.textAlign = 'center';
          successMsg.style.marginTop = '10px';
          successMsg.style.fontWeight = 'bold';
          successMsg.textContent = 'Your feedback has been received!';
          
          remarkForm.appendChild(successMsg);
          
          
          setTimeout(() => {
            if (successMsg.parentNode) {
              successMsg.parentNode.removeChild(successMsg);
            }
          }, 3000);
          
        } else {
          throw new Error(data.error || "Failed to submit remark");
        }
      } catch (error) {
        console.error(" Error submitting remark:", error);
        
        
        if (error.message.includes("fetch")) {
          alert(" Cannot connect to server. Please check if the server is running.");
        } else {
          alert(` ${error.message}`);
        }
      } finally {
      
        submitButton.disabled = false;
        submitButton.textContent = originalText;
      }
    });
  }

  
  document.querySelectorAll("nav a, .btn2").forEach((link) =>
    link.addEventListener("click", (e) => {
      if (link.href.includes("#")) {
        e.preventDefault();
        const targetId = link.href.split("#")[1];
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth" });
        }
      }
    })
  );

  
  const remarkTextarea = document.getElementById("remark");
  if (remarkTextarea) {
    const maxChars = 1000;
    
    const counter = document.createElement('div');
    counter.style.textAlign = 'right';
    counter.style.fontSize = '0.9rem';
    counter.style.color = '#666';
    counter.style.marginTop = '5px';
    
    remarkTextarea.parentNode.insertBefore(counter, remarkTextarea.nextSibling);
    
    
    remarkTextarea.addEventListener('input', function() {
      const remaining = maxChars - this.value.length;
      counter.textContent = `${this.value.length}/${maxChars} characters`;
      
      if (remaining < 50) {
        counter.style.color = '#ef4444';
      } else if (remaining < 100) {
        counter.style.color = '#f59e0b';
      } else {
        counter.style.color = '#666';
      }
    });
    

    remarkTextarea.dispatchEvent(new Event('input'));
  }


  function checkServerConnection() {
    fetch('http://localhost:3000/api/health')
      .then(response => response.json())
      .then(data => {
        if (data.status === 'healthy') {
          console.log(' Server connection healthy');
        }
      })
      .catch(error => {
        console.warn('⚠️ Server connection issue:', error.message);
      });
  }

 
  checkServerConnection();
  
  
  setInterval(checkServerConnection, 30000);

  console.log(" Portfolio JavaScript loaded successfully!");
});