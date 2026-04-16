import json
import boto3
from datetime import datetime
import uuid
from decimal import Decimal

dynamodb = boto3.resource('dynamodb')
sns = boto3.client('sns')
sqs = boto3.client('sqs')
QUEUE_URL = "https://sqs.ap-south-1.amazonaws.com/097556381774/delivery-queue"

table = dynamodb.Table('DeliveryNotifications')
pickup_table = dynamodb.Table('PickupRequests')  # Separate table for pickups
agent_table = dynamodb.Table('Agents')  # Separate table for agents

TOPIC_ARN = "arn:aws:sns:ap-south-1:097556381774:DeliveryNotificationTopic"


def convert_dynamodb_item(item):
    """Convert DynamoDB item to JSON-serializable format"""
    if not item:
        return item
    
    converted = {}
    for key, value in item.items():
        if isinstance(value, Decimal):
            converted[key] = float(value)
        elif isinstance(value, list):
            converted[key] = [convert_dynamodb_item(i) if isinstance(i, dict) else i for i in value]
        elif isinstance(value, dict):
            converted[key] = convert_dynamodb_item(value)
        else:
            converted[key] = value
    
    return converted


def convert_dynamodb_item(item):
    """Convert DynamoDB item to JSON-serializable format"""
    if not item:
        return item
    
    converted = {}
    for key, value in item.items():
        if isinstance(value, Decimal):
            converted[key] = float(value)
        elif isinstance(value, list):
            converted[key] = [convert_dynamodb_item(i) if isinstance(i, dict) else i for i in value]
        elif isinstance(value, dict):
            converted[key] = convert_dynamodb_item(value)
        else:
            converted[key] = value
    
    return converted


def format_phone_number(phone):
    """Format phone number for SMS (E.164 format)"""
    if not phone:
        return phone
    
    # Remove all non-digits
    digits = ''.join(filter(str.isdigit, phone))
    
    # Indian numbers (10 digits starting with 6-9)
    if len(digits) == 10 and digits[0] in ['6', '7', '8', '9']:
        return f"+91{digits}"
    
    # International numbers (starting with +)
    if phone.startswith('+'):
        return phone
    
    # Default: Add +91 for 10-digit Indian numbers
    if len(digits) == 10:
        return f"+91{digits}"
    
    return phone

def create_status_message(customer, parcel_id, old_status, new_status):
    """Create detailed SMS message for status updates"""
    messages = {
        'pending': f' Your parcel {parcel_id} is pending pickup',
        'received': f' Parcel {parcel_id} received at warehouse and ready for delivery',
        'out-for-delivery': f' Parcel {parcel_id} is out for delivery! Expected delivery within 24 hours.',
        'delivered': f' Parcel {parcel_id} has been delivered successfully! Thank you for using our service.'
    }
    
    return messages.get(new_status, f' Status update for parcel {parcel_id}: {old_status} → {new_status}')

def lambda_handler(event, context):

    print("FULL EVENT:", json.dumps(event))

    method = event.get('requestContext', {}).get('http', {}).get('method', '')
    path = event.get('rawPath', '')

    print("METHOD:", method)
    print("PATH:", path)

    #  CORS HEADERS
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'OPTIONS,POST,GET,PUT'
    }

    #  HANDLE PREFLIGHT
    if method == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({'message': 'CORS OK'})
        }

    # ---------------- CREATE PARCEL ----------------
    if method == 'POST' and '/parcels' in path:

        print("Entered POST /parcels")

        body = json.loads(event.get('body', '{}'))

        parcel_id = str(uuid.uuid4())

        item = {
            'delivery_id': parcel_id,
            'customer': body.get('customer', body.get('customerName', 'Unknown')),
            'status': body.get('status', 'pending'),
            'phone': format_phone_number(body.get('phone', '')),
            'email': body.get('email', ''),
            'address': body.get('address', ''),
            'description': body.get('description', ''),
            'createdAt': datetime.now().isoformat()
        }

        print("ITEM:", item)
        table.put_item(Item=item)
        print("Saved to DynamoDB")

        # ➕ SEND TO SQS (create event)
        try:
            sqs.send_message(
                QueueUrl=QUEUE_URL,
                MessageBody=json.dumps({
                    "type": "CREATE",
                    "data": item
                })
            )
            print("Message sent to SQS")
        except Exception as e:
            print("SQS ERROR:", str(e))

        message = f"Hello {item['customer']}, your parcel is created.  Tracking ID: {item['delivery_id']}  Status: {item['status']}"
        print("Message:", message)

        try:
            email_response = sns.publish(
                TopicArn=TOPIC_ARN,
                Message=message,
                Subject="Parcel Created - SwiftShip"
            )
            print("Email response:", email_response)
        except Exception as e:
            print("Email ERROR:", str(e))

        try:
            if item['phone']:
                sms_response = sns.publish(
                    PhoneNumber=item['phone'],
                    Message=create_status_message(
                        item.get('customer', 'Unknown'),
                        item.get('delivery_id', ''),
                        'created',
                        item.get('status', '')
                    )
                )
                print("SMS response:", sms_response)
        except Exception as e:
            print("SMS ERROR:", str(e))

        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'message': 'Parcel created successfully',
                'parcelId': parcel_id,  # Return as parcelId for frontend
                'customer': item['customer'],
                'status': item['status']
            })
        }

    # ---------------- GET PARCEL BY ID ----------------
    elif method == 'GET' and '/parcels' in path and len(path.split('/')) > 2:
        parcel_id = path.split('/')[2]
        print(f"Getting parcel by ID: {parcel_id}")
        
        try:
            response = table.get_item(Key={'delivery_id': parcel_id})
            item = response.get('Item', {})
            
            if not item:
                print("Parcel not found")
                return {
                    'statusCode': 404,
                    'headers': headers,
                    'body': json.dumps({'message': 'Parcel not found'})
                }
            
            print("Parcel found:", item)
            return {
                'statusCode': 200,
                'headers': headers,
                'body': json.dumps(item)
            }
            
        except Exception as e:
            print(f"Error getting parcel: {e}")
            return {
                'statusCode': 500,
                'headers': headers,
                'body': json.dumps({'message': 'Error retrieving parcel', 'error': str(e)})
            }
    
    


    # ---------------- GET ALL ----------------
    elif method == 'GET' and '/parcels' in path and 'status' not in path:
        print("Fetching all parcels")
        response = table.scan()
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps(response.get('Items', []))
        }
    
    
    # ---------------- UPDATE STATUS ----------------
    elif method == 'PUT' and '/status' in path:

        print("Entered PUT /status")

        parcel_id = path.split('/')[2]

        body = json.loads(event.get('body', '{}'))
        new_status = body.get('status', 'updated')

        # First, get the current item to retrieve old status
        response = table.get_item(Key={'delivery_id': parcel_id})
        item = response.get('Item', {})
        old_status = item.get('status', 'unknown')

        # Then update the status
        table.update_item(
            Key={'delivery_id': parcel_id},  # Use delivery_id for lookup
            UpdateExpression="set #s = :s",
            ExpressionAttributeNames={'#s': 'status'},
            ExpressionAttributeValues={':s': new_status}
        )

        print("Status updated")

        try:
            sqs.send_message(
                QueueUrl=QUEUE_URL,
                MessageBody=json.dumps({
                    "type": "UPDATE",
                    "parcel_id": parcel_id,
                    "old_status": old_status,
                    "new_status": new_status
                })
            )
            print("Status update sent to SQS")
        except Exception as e:
            print("SQS ERROR:", str(e))    


        # Get the updated item with new status
        response = table.get_item(Key={'delivery_id': parcel_id})
        item = response.get('Item', {})

        message = f"Hello {item.get('customer')}, your parcel status is now: {new_status}"
        print("Update message:", message)

        try:
            email_response = sns.publish(
                TopicArn=TOPIC_ARN,
                Message=message,
                Subject="Parcel Status Updated"
            )
            print("Email response:", email_response)
        except Exception as e:
            print("Email ERROR:", str(e))

        try:
            if item.get('phone'):
                sms_response = sns.publish(
                    PhoneNumber=format_phone_number(item.get('phone')),
                    Message=create_status_message(
                        item.get('customer', 'Unknown'),
                        item.get('delivery_id', ''),
                        old_status,
                        new_status
                    )
                )
                print("SMS response:", sms_response)
        except Exception as e:
            print("SMS ERROR:", str(e))

        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({'message': 'Status updated successfully'})
        }

    # ---------------- CREATE PICKUP REQUEST ----------------
    elif method == 'POST' and '/pickups' in path:
        print("Creating pickup request")
        print("Raw event body:", event.get('body', '{}'))
        
        try:
            body = json.loads(event.get('body', '{}'))
            print("Parsed body:", body)
            
            pickup_id = str(uuid.uuid4())
            print("Generated pickup_id:", pickup_id)
            
            item = {
                'pickup_id': pickup_id,
                'customerName': body.get('customerName', 'Unknown'),
                'email': body.get('email', ''),
                'phone': format_phone_number(body.get('phone', '')),
                'pickupAddress': body.get('pickupAddress', ''),
                'pickupDate': body.get('pickupDate', ''),
                'pickupTime': body.get('pickupTime', ''),
                'specialInstructions': body.get('specialInstructions', ''),
                'status': 'pending',
                'agent': 'Not Assigned',
                'createdAt': datetime.now().isoformat()
            }
            
            print("PICKUP ITEM:", item)
            
            # Store in separate pickup table
            pickup_table.put_item(Item=item)
            print("Pickup request saved to DynamoDB")
            
            # Send notification
            message = f"Hello {item['customerName']}, your pickup request has been scheduled for {item['pickupDate']} at {item['pickupTime']}. Pickup ID: {item['pickup_id']}"
            print("Pickup message:", message)
            
            try:
                email_response = sns.publish(
                    TopicArn=TOPIC_ARN,
                    Message=message,
                    Subject="Pickup Request Scheduled - SwiftShip"
                )
                print("Pickup email response:", email_response)
            except Exception as e:
                print("Pickup email ERROR:", str(e))
            
            try:
                if item.get('phone'):
                    sms_response = sns.publish(
                        PhoneNumber=format_phone_number(item.get('phone')),
                        Message=message
                    )
                    print("Pickup SMS response:", sms_response)
            except Exception as e:
                print("Pickup SMS ERROR:", str(e))
            
            return {
                'statusCode': 200,
                'headers': headers,
                'body': json.dumps({
                    'message': 'Pickup request scheduled successfully',
                    'pickupId': pickup_id,
                    'customer': item['customerName'],
                    'status': item['status']
                })
            }
            
        except Exception as e:
            print("PICKUP CREATION ERROR:", str(e))
            print("Error details:", e)
            return {
                'statusCode': 500,
                'headers': headers,
                'body': json.dumps({
                    'message': 'Failed to schedule pickup request',
                    'error': str(e)
                })
            }

    # ---------------- GET PICKUP REQUESTS ----------------
    elif method == 'GET' and '/pickups' in path:
        print("Fetching pickup requests")
        
        response = pickup_table.scan()
        pickups = response.get('Items', [])
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps(pickups)
        }

    # ---------------- AGENT MANAGEMENT ----------------
    elif method == 'GET' and '/agents' in path:
        print("Fetching agents")
        print("Initializing DynamoDB resources...")
        
        try:
            # Check if agent_table exists by trying to describe it
            print(f"Attempting to access table: {agent_table.name}")
            print(f"Table object created: {agent_table is not None}")
            
            print("Starting table scan...")
            response = agent_table.scan()
            print("Table scan completed")
            
            agents = response.get('Items', [])
            print(f"Found {len(agents)} agents")
            
            if agents:
                print("Sample agent data:", agents[0])
            
            # Ensure consistent field naming for frontend compatibility
            formatted_agents = []
            for agent in agents:
                formatted_agent = convert_dynamodb_item({
                    'id': agent.get('agent_id'),  # Add 'id' field for frontend compatibility
                    'agent_id': agent.get('agent_id'),
                    'name': agent.get('name'),
                    'email': agent.get('email'),
                    'phone': agent.get('phone'),
                    'status': agent.get('status'),
                    'currentAssignments': agent.get('currentAssignments', 0),
                    'createdAt': agent.get('createdAt')
                })
                formatted_agents.append(formatted_agent)
            
            print(f"Formatted {len(formatted_agents)} agents for response")
            
            return {
                'statusCode': 200,
                'headers': headers,
                'body': json.dumps(formatted_agents)
            }
        except Exception as e:
            error_type = str(type(e).__name__)
            error_message = str(e)
            print(f"ERROR TYPE: {error_type}")
            print(f"ERROR MESSAGE: {error_message}")
            print(f"AGENT TABLE NAME: {agent_table.name}")
            print(f"FULL ERROR: {e}")
            
            # Check for specific DynamoDB errors
            if 'ResourceNotFoundException' in error_message or 'Requested resource not found' in error_message:
                print("ERROR: Agents table does not exist")
                return {
                    'statusCode': 404,
                    'headers': headers,
                    'body': json.dumps({
                        'message': 'Agents table does not exist',
                        'error': 'Please create the Agents table in DynamoDB',
                        'table': agent_table.name,
                        'setup_required': True
                    })
                }
            elif 'AccessDeniedException' in error_message or 'Access Denied' in error_message:
                print("ERROR: Permission denied")
                return {
                    'statusCode': 403,
                    'headers': headers,
                    'body': json.dumps({
                        'message': 'Permission denied accessing Agents table',
                        'error': 'Check IAM permissions for DynamoDB access',
                        'table': agent_table.name
                    })
                }
            else:
                print("ERROR: Unknown error occurred")
                return {
                    'statusCode': 500,
                    'headers': headers,
                    'body': json.dumps({
                        'message': 'Failed to fetch agents',
                        'error': error_message,
                        'error_type': error_type,
                        'table': agent_table.name
                    })
                }
        
    elif method == 'POST' and '/agents' in path:
        print("Creating agent")
        
        body = json.loads(event.get('body', '{}'))
        agent_id = str(uuid.uuid4())
        
        item = {
            'agent_id': agent_id,
            'name': body.get('name', 'Unknown'),
            'email': body.get('email', ''),
            'phone': format_phone_number(body.get('phone', '')),
            'status': body.get('status', 'available'),
            'currentAssignments': 0,
            'createdAt': datetime.now().isoformat()
        }
        
        print("AGENT ITEM:", item)
        agent_table.put_item(Item=item)
        print("Agent saved to DynamoDB")
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'message': 'Agent created successfully',
                'agentId': agent_id,
                'name': item['name']
            })
        }
        
    elif method == 'PUT' and '/agents' in path and '/assign' not in path:
        print("Updating agent")
        
        agent_id = path.split('/')[2]
        body = json.loads(event.get('body', '{}'))
        
        update_expression = "SET "
        expression_values = {}
        expression_names = {}
        
        if 'name' in body:
            update_expression += "#n = :name, "
            expression_names["#n"] = "name"
            expression_values[":name"] = body['name']
        
        if 'email' in body:
            update_expression += "email = :email, "
            expression_values[":email"] = body['email']
            
        if 'phone' in body:
            update_expression += "phone = :phone, "
            expression_values[":phone"] = format_phone_number(body['phone'])
            
        if 'status' in body:
            update_expression += "#s = :status, "
            expression_names["#s"] = "status"
            expression_values[":status"] = body['status']
        
        # Remove trailing comma and space
        update_expression = update_expression.rstrip(", ")
        
        agent_table.update_item(
            Key={'agent_id': agent_id},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_values,
            ExpressionAttributeNames=expression_names if expression_names else None
        )
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({'message': 'Agent updated successfully'})
        }
        
    elif method == 'DELETE' and '/agents' in path:
        print("Deleting agent")
        
        agent_id = path.split('/')[2]
        agent_table.delete_item(Key={'agent_id': agent_id})
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({'message': 'Agent deleted successfully'})
        }

    # ---------------- ASSIGN AGENT TO PICKUP ----------------
    elif method == 'PUT' and '/pickups' in path and '/assign' in path:
        print("Assigning agent to pickup")
        
        pickup_id = path.split('/')[2]
        body = json.loads(event.get('body', '{}'))
        agent_id = body.get('agentId')
        
        # Get agent details
        agent_response = agent_table.get_item(Key={'agent_id': agent_id})
        agent = agent_response.get('Item', {})
        
        # Update pickup with agent assignment
        pickup_table.update_item(
            Key={'pickup_id': pickup_id},
            UpdateExpression="SET #a = :agent, #s = :status",
            ExpressionAttributeNames={'#a': 'agent', '#s': 'status'},
            ExpressionAttributeValues={
                ':agent': agent.get('name', 'Unknown'),
                ':status': 'assigned'
            }
        )
        
        # Update agent's assignment count
        agent_table.update_item(
            Key={'agent_id': agent_id},
            UpdateExpression="ADD #assignments :inc",
            ExpressionAttributeNames={'#assignments': 'currentAssignments'},
            ExpressionAttributeValues={':inc': 1}
        )
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'message': 'Agent assigned successfully',
                'pickupId': pickup_id,
                'agentName': agent.get('name', 'Unknown')
            })
        }

    # ---------------- DASHBOARD STATS ----------------
    elif method == 'GET' and '/dashboard/stats' in path:
        print("Fetching dashboard stats")
        
        try:
            # Get all parcels
            parcels_response = table.scan()
            parcels = parcels_response.get('Items', [])
            
            # Calculate stats
            total_parcels = len(parcels)
            out_for_delivery = len([p for p in parcels if p.get('status') == 'out-for-delivery'])
            delivered = len([p for p in parcels if p.get('status') == 'delivered'])
            pending = len([p for p in parcels if p.get('status') == 'pending'])
            received = len([p for p in parcels if p.get('status') == 'received'])
            
            stats = {
                'totalParcels': total_parcels,
                'outForDelivery': out_for_delivery,
                'delivered': delivered,
                'pending': pending,
                'received': received,
                'pickupRequests': 0  # Will be implemented when pickup system is ready
            }
            
            print("Dashboard stats:", stats)
            
            return {
                'statusCode': 200,
                'headers': headers,
                'body': json.dumps(stats)
            }
            
        except Exception as e:
            print(f"Error fetching dashboard stats: {e}")
            return {
                'statusCode': 500,
                'headers': headers,
                'body': json.dumps({'message': 'Error fetching dashboard stats', 'error': str(e)})
            }

    print("Route not found")

    return {
        'statusCode': 404,
        'headers': headers,
        'body': json.dumps({'message': 'Route not found'})
    }