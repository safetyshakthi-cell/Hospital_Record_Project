
        // Generate UHID
        function generateUHID() {
            const timestamp = new Date().getTime().toString().slice(-6);
            const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
            return `MR-${timestamp}-${randomNum}`;
        }
        
        // Handle form submission
        document.getElementById('medicalForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const fullName = document.getElementById('fullName').value;
            const age = document.getElementById('age').value;
            const gender = document.getElementById('gender').value;
            const operation = document.getElementById('operation').value;
            const date = document.getElementById('date').value;
            const hospital = document.getElementById('hospital').value;
            const notes = document.getElementById('notes').value;
            
            // Generate UHID if not exists
            let uhid = localStorage.getItem('uhid');
            if (!uhid) {
                uhid = generateUHID();
                localStorage.setItem('uhid', uhid);
            }
            
            // Display UHID
            document.getElementById('uhidText').textContent = uhid;
            
            // Generate QR Code
            const qrElement = document.getElementById('qrcode');
            qrElement.innerHTML = '';
            new QRCode(qrElement, {
                text: uhid,
                width: 180,
                height: 180
            });
            
            // Save record
            const record = {
                fullName,
                age,
                gender,
                operation,
                date,
                hospital,
                notes,
                uhid
            };
            
            // Get existing records or create new array
            let records = JSON.parse(localStorage.getItem('medicalRecords') || '[]');
            records.push(record);
            localStorage.setItem('medicalRecords', JSON.stringify(records));
            
            // Update records table
            updateRecordsTable();
            
            // Show success message
            alert('Medical record saved successfully! Your UHID is: ' + uhid);
        });
        
        // Update records table
        function updateRecordsTable() {
            const records = JSON.parse(localStorage.getItem('medicalRecords') || '[]');
            const recordsList = document.getElementById('recordsList');
            
            if (records.length === 0) {
                recordsList.innerHTML = '<tr><td colspan="4" style="text-align: center;">No records yet. Add your first medical record above.</td></tr>';
                return;
            }
            
            recordsList.innerHTML = '';
            records.forEach(record => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${record.date}</td>
                    <td>${record.operation}</td>
                    <td>${record.hospital}</td>
                    <td><button class="btn" style="padding: 5px 10px; font-size: 0.8rem;" onclick="viewDetails('${record.uhid}')">View Details</button></td>
                `;
                recordsList.appendChild(row);
            });
        }
        
        // View details function
        function viewDetails(uhid) {
            const records = JSON.parse(localStorage.getItem('medicalRecords') || '[]');
            const record = records.find(r => r.uhid === uhid);
            
            if (record) {
                alert(`Patient: ${record.fullName}\nAge: ${record.age}\nGender: ${record.gender}\nOperation: ${record.operation}\nDate: ${record.date}\nHospital: ${record.hospital}\nNotes: ${record.notes || 'N/A'}`);
            }
        }
        
        // Print QR Code
        function printQRCode() {
            const uhid = localStorage.getItem('uhid');
            if (!uhid) {
                alert('Please generate a UHID first by saving a medical record.');
                return;
            }
            
            const printWindow = window.open('', '_blank');
            printWindow.document.write(`
                <html>
                    <head>
                        <title>MediRecord QR Code</title>
                        <style>
                            body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
                            .card { border: 2px solid #1a75bc; border-radius: 10px; padding: 20px; max-width: 400px; margin: 0 auto; }
                            h2 { color: #1a75bc; }
                            .instructions { margin-top: 20px; text-align: left; }
                        </style>
                    </head>
                    <body>
                        <div class="card">
                            <h2>MediRecord Medical ID</h2>
                            <p>Scan this code in case of emergency to access medical records</p>
                            <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${uhid}" alt="Medical QR Code">
                            <p><strong>UHID:</strong> ${uhid}</p>
                            <div class="instructions">
                                <p><strong>Instructions for medical professionals:</strong></p>
                                <ol>
                                    <li>Scan this QR code with any QR scanner</li>
                                    <li>You will be directed to the patient's medical history</li>
                                    <li>Use this information to provide appropriate care</li>
                                </ol>
                            </div>
                        </div>
                    </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.print();
        }
        
        // Initialize page
        window.onload = function() {
            // Check if UHID exists
            const uhid = localStorage.getItem('uhid');
            if (uhid) {
                document.getElementById('uhidText').textContent = uhid;
                
                // Generate QR Code
                const qrElement = document.getElementById('qrcode');
                qrElement.innerHTML = '';
                new QRCode(qrElement, {
                    text: uhid,
                    width: 180,
                    height: 180
                });
            }
            
            // Load existing records
            updateRecordsTable();
        };

        // Function to generate a 5-digit unique number based on SHA-256 hash
    function generate5DigitNumber(input) {
      const shaObj = new jsSHA("SHA-256", "TEXT");
      shaObj.update(input);
      const hash = shaObj.getHash("HEX");

      // Extract digits to form a 5-digit number
      let decimalStr = '';
      for (let i = 0; i < hash.length && decimalStr.length < 5; i++) {
        const char = hash.charAt(i);
        if (!isNaN(char)) {
          decimalStr += char;
        }
      }
      // Pad with zeros if less than 5 digits
      while (decimalStr.length < 5) {
        decimalStr += '0';
      }
      return decimalStr;
    }

    document.getElementById('userForm').addEventListener('submit', function(event) {
      event.preventDefault();

      const name = document.getElementById('name').value.trim();
      const age = document.getElementById('age').value.trim();
      const gender = document.getElementById('gender').value;
      const email = document.getElementById('email').value.trim();
      const location = document.getElementById('location').value.trim();

      const combinedStr = name + '|' + age + '|' + gender + '|' + email + '|' + location;
      const unique5Digit = generate5DigitNumber(combinedStr);

      QRCode.toCanvas(document.getElementById('qrcode'), unique5Digit, function(error) {
        if (error) console.error(error);
        else console.log('QR Code generated: ' + unique5Digit);
      });
    });